import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';

const VOICE_NAME = 'uk-UA-OstapNeural';
const VOICE_LABEL = 'Остап';
const PHRASES_PATH = path.resolve('scripts/tts-phrases.json');
const OVERRIDES_PATH = path.resolve('scripts/tts-overrides.json');
const OUT_DIR = path.resolve('public/assets/audio/tts');
const PARTS_DIR = path.join(OUT_DIR, 'parts');
const MANIFEST_PATH = path.join(OUT_DIR, 'manifest.json');
const CATALOG_PATH = path.join(OUT_DIR, 'catalog.json');
const HARD_G_DIR = path.resolve('scripts/tts-hard-g');

const require = createRequire(import.meta.url);

function loadMsEdgeTts() {
  for (const candidate of ['/tmp/tts-gen/node_modules/msedge-tts', 'msedge-tts']) {
    try {
      return require(candidate);
    } catch {
      // try next
    }
  }
  throw new Error('msedge-tts not found in /tmp/tts-gen/node_modules/msedge-tts');
}

function escapeRegExp(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function escapeXml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function normalizeTtsKey(text) {
  return text
    .replace(/\u0301/g, '')
    .replace(/,/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/[.!]+$/g, '')
    .trim();
}

function shortHash(text) {
  return crypto.createHash('sha1').update(text, 'utf8').digest('hex').slice(0, 10);
}

const DEFAULT_PROSODY = { pitch: '+4st', volume: '+30%', rate: '-20%' };
const DEFAULT_UNSTRESSED_PROSODY = { pitch: '-3st', volume: '-20%', rate: '+18%' };

function getProsodyConfig(overrides) {
  return {
    stress: {
      pitch: overrides?.prosody?.pitch ?? DEFAULT_PROSODY.pitch,
      volume: overrides?.prosody?.volume ?? DEFAULT_PROSODY.volume,
      rate: overrides?.prosody?.rate ?? DEFAULT_PROSODY.rate,
    },
    unstressed: {
      pitch: overrides?.unstressedProsody?.pitch ?? DEFAULT_UNSTRESSED_PROSODY.pitch,
      volume: overrides?.unstressedProsody?.volume ?? DEFAULT_UNSTRESSED_PROSODY.volume,
      rate: overrides?.unstressedProsody?.rate ?? DEFAULT_UNSTRESSED_PROSODY.rate,
    },
  };
}

function prosodyTag(text, cfg) {
  return `<prosody pitch='${escapeXml(cfg.pitch)}' volume='${escapeXml(cfg.volume)}' rate='${escapeXml(cfg.rate)}'>${text}</prosody>`;
}

function hasProsodyMarkup(text) {
  return /\[[^\]]+\]|\{[^}]+\}|\[\[L:[^\]]+\]\]/.test(text);
}

function buildProsodySsml(markedText, prosody) {
  const stressedMatches = markedText.match(/\[[^\]]+\]/g) ?? [];
  const unstressedMatches = markedText.match(/\{[^}]+\}/g) ?? [];
  let inner;
  if (unstressedMatches.length > 0 && stressedMatches.length + unstressedMatches.length <= 2) {
    inner = escapeXml(markedText)
      .replace(/\{([^}]+)\}/g, (_, part) => prosodyTag(part, prosody.unstressed))
      .replace(/\[([^\]]+)\]/g, (_, syl) => prosodyTag(syl, prosody.stress));
  } else if (stressedMatches.length === 1 && unstressedMatches.length === 0) {
    inner = escapeXml(markedText).replace(
      /([\p{L}\u0301’']*)(\[[^\]]+\])([\p{L}\u0301’']*)/u,
      (_, before, bracketed, after) => {
        const syl = bracketed.slice(1, -1);
        const stressedPart = prosodyTag(syl, prosody.stress);
        if (!before && !after) return stressedPart;
        if (after.length >= before.length) {
          return `${before}${stressedPart}${prosodyTag(after, prosody.unstressed)}`;
        }
        return `${prosodyTag(before, prosody.unstressed)}${stressedPart}${after}`;
      }
    );
  } else {
    inner = escapeXml(markedText)
      .replace(/\{([^}]+)\}/g, '$1')
      .replace(/\[([^\]]+)\]/g, (_, syl) => prosodyTag(syl, prosody.stress));
  }
  return `<speak version='1.0' xmlns='http://www.w3.org/2001/10/synthesis' xml:lang='uk-UA'><voice name='${VOICE_NAME}'>${inner}</voice></speak>`;
}

function applyWordOverrides(text, overrides) {
  let out = text;
  const wordMap = overrides?.wordOverrides ?? {};
  for (const [from, to] of Object.entries(wordMap)) {
    if (!from) continue;
    const re = new RegExp(`(?<![\\p{L}\\u0301])${escapeRegExp(from)}(?![\\p{L}\\u0301])`, 'gu');
    out = out.replace(re, to);
  }
  return out;
}

function trimMp3Edges(srcPath, dstPath) {
  fs.mkdirSync(path.dirname(dstPath), { recursive: true });
  execFileSync(
    'ffmpeg',
    [
      '-y',
      '-loglevel',
      'error',
      '-i',
      srcPath,
      '-af',
      'silenceremove=start_periods=1:start_threshold=-42dB:start_silence=0.015,areverse,silenceremove=start_periods=1:start_threshold=-42dB:start_silence=0.025,areverse',
      '-ar',
      '24000',
      '-ac',
      '1',
      '-b:a',
      '48k',
      dstPath,
    ],
    { stdio: 'pipe' }
  );
}

async function synthesizePart(MsEdgeTTS, OUTPUT_FORMAT, spokenText, prosody, dstPath) {
  const prebuiltMatch = spokenText.trim().match(/^\[\[g:([a-z]+)\]\][.,!?]?$/);
  const tmpDir = path.join(OUT_DIR, `.tmp_part_${process.pid}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`);
  fs.mkdirSync(tmpDir, { recursive: true });
  try {
    const rawFile = path.join(tmpDir, 'raw.mp3');
    if (prebuiltMatch) {
      const clipPath = path.join(HARD_G_DIR, `${prebuiltMatch[1]}.mp3`);
      if (!fs.existsSync(clipPath)) throw new Error(`Missing hard-G clip: ${clipPath}`);
      fs.copyFileSync(clipPath, rawFile);
    } else {
      let tts = null;
      try {
        tts = new MsEdgeTTS();
        await tts.setMetadata(VOICE_NAME, OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3);
        // Strip || splice markers for standalone part chunks
        const cleanText = spokenText.replace(/\s*\|\|\s*/g, ' ').replace(/\s+/g, ' ').trim();
        const res = hasProsodyMarkup(cleanText)
          ? await tts.rawToFile(tmpDir, buildProsodySsml(cleanText, prosody))
          : await tts.toFile(tmpDir, cleanText);
        if (!res?.audioFilePath || !fs.existsSync(res.audioFilePath)) {
          throw new Error('Empty TTS output');
        }
        fs.renameSync(res.audioFilePath, rawFile);
      } finally {
        try {
          tts?.close();
        } catch {
          // ignore
        }
      }
    }
    trimMp3Edges(rawFile, dstPath);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

async function synthesizePartWithRetry(MsEdgeTTS, OUTPUT_FORMAT, spokenText, prosody, dstPath) {
  let lastErr;
  for (let attempt = 1; attempt <= 4; attempt++) {
    try {
      await synthesizePart(MsEdgeTTS, OUTPUT_FORMAT, spokenText, prosody, dstPath);
      return;
    } catch (err) {
      lastErr = err;
      if (attempt < 4) await new Promise((r) => setTimeout(r, 500 * attempt));
    }
  }
  throw lastErr;
}

function getFolderStats(dir) {
  let files = 0;
  let bytes = 0;
  function walk(d) {
    for (const f of fs.readdirSync(d)) {
      const p = path.join(d, f);
      const st = fs.statSync(p);
      if (st.isDirectory()) walk(p);
      else if (f.endsWith('.mp3')) {
        files++;
        bytes += st.size;
      }
    }
  }
  if (fs.existsSync(dir)) walk(dir);
  return { files, bytes };
}

async function main() {
  const phrases = JSON.parse(fs.readFileSync(PHRASES_PATH, 'utf8'));
  const overrides = JSON.parse(fs.readFileSync(OVERRIDES_PATH, 'utf8'));
  const oldManifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8'));
  const prosody = getProsodyConfig(overrides);
  const phraseOverrides = overrides.phraseOverrides ?? {};

  const before = getFolderStats(OUT_DIR);
  console.log(`BEFORE: ${before.files} MP3 files, ${(before.bytes / 1048576).toFixed(2)} MB`);

  fs.mkdirSync(PARTS_DIR, { recursive: true });

  // Index existing solo MP3 files (never re-synthesize already verified solo clips!)
  const soloFileByLower = new Map();
  const soloSpokenByLower = new Map();
  const stripQuery = (f) => f.split('?')[0];

  const getOldFile = (key) => {
    const raw = oldManifest.entries[key];
    if (!raw || typeof raw !== 'string') return null;
    const clean = stripQuery(raw);
    const full = path.join(OUT_DIR, clean);
    return fs.existsSync(full) ? clean : null;
  };

  for (const p of phrases) {
    if (
      p.category === 'word' &&
      !p.displayText.startsWith('Слово,') &&
      !p.displayText.startsWith('У слові ')
    ) {
      const f = getOldFile(p.key);
      if (f) soloFileByLower.set(p.displayText.toLowerCase(), f);
    } else if (p.category === 'treat') {
      const f = getOldFile(p.key);
      if (f) soloFileByLower.set(p.displayText.toLowerCase(), f);
    }
  }

  const letterFileByName = new Map();
  for (const p of phrases) {
    if (p.category === 'letter_solo') {
      const f = getOldFile(p.key);
      if (f) letterFileByName.set(p.displayText.trim(), f);
    }
  }

  const numberFileByWord = new Map();
  for (const p of phrases) {
    if (
      p.category === 'number' &&
      !p.displayText.includes(' ') &&
      !p.displayText.includes(',')
    ) {
      const f = getOldFile(p.key);
      if (f) numberFileByWord.set(p.displayText.trim().toLowerCase(), f);
    }
  }

  const NUMBER_WORDS = {
    '1': 'один',
    '2': 'два',
    '3': 'три',
    '4': 'чотири',
    '5': 'п’ять',
    '6': 'шість',
    '7': 'сім',
    '8': 'вісім',
    '9': 'дев’ять',
    '10': 'десять',
  };

  // Harvest hand-tuned stress markup for syllable/gift tails from existing phraseOverrides
  const tailSpokenByLower = new Map();
  for (const p of phrases) {
    if (p.category === 'celebrate_gift') {
      const tailLower = p.displayText.replace(/^Це\s+/, '').replace(/[.!]+$/, '').trim().toLowerCase();
      const ovr = phraseOverrides[p.displayText];
      if (ovr) {
        const cleanTail = ovr
          .replace(/^Це\s*(?:\|\|\s*)?/i, '')
          .replace(/\s*\|\|\s*/g, ' ')
          .trim();
        // Keep only if <= 2 prosody tags total
        const tagCount = (cleanTail.match(/\[[^\]]+\]|\{[^}]+\}/g) ?? []).length;
        if (tagCount <= 2) {
          tailSpokenByLower.set(tailLower, cleanTail);
        }
      }
    }
    if (p.category === 'syllables' || p.category === 'syllables_gift') {
      const m = p.displayText.match(/:\s*(.+?)[.!]*$/);
      if (!m) continue;
      const tailLower = m[1].trim().toLowerCase();
      if (tailSpokenByLower.has(tailLower)) continue;
      const ovr = phraseOverrides[p.displayText];
      if (ovr && ovr.includes(':')) {
        const afterColon = ovr
          .slice(ovr.indexOf(':') + 1)
          .replace(/\s*\|\|\s*/g, ' ')
          .trim();
        const tagCount = (afterColon.match(/\[[^\]]+\]|\{[^}]+\}/g) ?? []).length;
        if (tagCount <= 2 && afterColon.length > 0) {
          tailSpokenByLower.set(tailLower, afterColon);
        }
      }
    }
  }

  // Registry of trimmed reusable part files under parts/<id>.mp3
  const trimmedCache = new Map(); // sourceRelOrSynthKey -> relPath 'parts/xxx.mp3'
  const synthQueue = []; // { id, relPath, spokenText }

  function registerExistingTrimmed(srcRel, labelKey) {
    if (trimmedCache.has(labelKey)) return trimmedCache.get(labelKey);
    const id = shortHash(`existing:${srcRel}`);
    const relPath = `parts/${id}.mp3`;
    const absDst = path.join(OUT_DIR, relPath);
    const absSrc = path.join(OUT_DIR, srcRel);
    if (!fs.existsSync(absDst)) {
      trimMp3Edges(absSrc, absDst);
    }
    trimmedCache.set(labelKey, relPath);
    return relPath;
  }

  function registerSynthPart(partKey, spokenText) {
    if (trimmedCache.has(partKey)) return trimmedCache.get(partKey);
    const id = shortHash(`synth:${partKey}:${spokenText}`);
    const relPath = `parts/${id}.mp3`;
    const absDst = path.join(OUT_DIR, relPath);
    if (!fs.existsSync(absDst)) {
      synthQueue.push({ id: partKey, relPath, absDst, spokenText });
    }
    trimmedCache.set(partKey, relPath);
    return relPath;
  }

  // Pre-register shared phrase building blocks with verified stress markup
  const PART_SLOVO = registerSynthPart('p_slovo', 'Слово,');
  const PART_U_SLOVI = registerSynthPart('p_u_slovi', 'У [сло]ві');
  const PART_CE = registerSynthPart('p_ce', 'Це');
  const PART_NA_LITERU = registerSynthPart('p_na_literu', 'на [лі]{те}ру');
  const PART_LITERA = registerSynthPart('p_litera', 'Літера');
  const PART_CE_LITERA = registerSynthPart('p_ce_litera', 'Це літера');
  const PART_SHUKAIMO_LIT = registerSynthPart('p_shukaimo_lit', 'Шукаймо слова на [лі]{те}ру');
  const PART_USI_MAL = registerSynthPart('p_usi_mal', 'Усі малюнки на [лі]{те}ру');
  const PART_ZNAIDENO = registerSynthPart('p_znaideno', 'знайдено!');
  const PART_VYBERY_LIT = registerSynthPart('p_vybery_lit', 'Вибери потрібну літеру!');
  const PART_PRYBERY_LIT = registerSynthPart('p_prybery_lit', 'Прибе[ри] зайві літери!');
  const PART_NEMA_Y = registerSynthPart('p_nema_y', 'немає літери И.');
  const PART_NEMA_MZ = registerSynthPart('p_nema_mz', 'немає м’якого знака.');
  const PART_ULIUBLENE = registerSynthPart('p_uliublene', 'улюблене частування!');
  const PART_MENShE_NIZH = registerSynthPart('p_menshe', 'менше ніж');
  const PART_BILShE_NIZH = registerSynthPart('p_bilshe', 'більше ніж');
  const PART_PORIVNU_PO = registerSynthPart('p_porivnu', 'Порівну, по');
  const PART_KOZHNOMU_PO = registerSynthPart('p_kozhnomu', 'Кожному по');
  const PART_I_ZALYSHYLOS = registerSynthPart('p_zalyshylos', 'і залишилось');
  const PART_I_CHYSLO = registerSynthPart('p_i_chyslo', 'І число,');
  const PART_CE_CHYSLO = registerSynthPart('p_ce_chyslo', 'Це число');

  const getWordPart = (word) => {
    const lower = word.trim().toLowerCase();
    const existing = soloFileByLower.get(lower);
    if (!existing) return null;
    return registerExistingTrimmed(existing, `word:${lower}`);
  };

  const getLetterPart = (name) => {
    const trimmed = name.trim();
    const existing = letterFileByName.get(trimmed);
    if (!existing) return null;
    return registerExistingTrimmed(existing, `letter:${trimmed}`);
  };

  const getNumberPart = (digitOrWord) => {
    const key = NUMBER_WORDS[digitOrWord] ?? digitOrWord.trim().toLowerCase();
    const existing = numberFileByWord.get(key);
    if (!existing) return null;
    return registerExistingTrimmed(existing, `num:${key}`);
  };

  const getTailPart = (displayTail) => {
    const lower = displayTail.trim().replace(/[.!]+$/, '').toLowerCase();
    const customSpoken = tailSpokenByLower.get(lower);
    const spoken = customSpoken ?? applyWordOverrides(`${displayTail.trim().replace(/[.!]+$/, '')}!`, overrides);
    // Keep at most 2 prosody tags for Edge ReadAloud
    const tagCount = (spoken.match(/\[[^\]]+\]|\{[^}]+\}/g) ?? []).length;
    const safeSpoken = tagCount <= 2 ? spoken : spoken.replace(/\{([^}]+)\}/g, '$1');
    return registerSynthPart(`tail:${lower}`, safeSpoken);
  };

  const newEntries = {};
  const newItems = [];
  const keptRootFiles = new Set();
  const seenKeys = new Set();
  let composedCount = 0;
  let dedupedPunctCount = 0;

  const recordSingle = (normKey, p, fileRel) => {
    if (seenKeys.has(normKey)) {
      dedupedPunctCount++;
      return;
    }
    seenKeys.add(normKey);
    const versioned = oldManifest.entries[p.key] ?? fileRel;
    newEntries[normKey] = versioned;
    keptRootFiles.add(stripQuery(versioned));
    newItems.push({
      key: normKey,
      displayText: p.displayText,
      spokenText: p.displayText,
      category: p.category,
      file: versioned,
    });
  };

  const recordComposed = (normKey, p, parts) => {
    if (seenKeys.has(normKey)) {
      dedupedPunctCount++;
      return;
    }
    seenKeys.add(normKey);
    if (parts.length === 1) {
      newEntries[normKey] = parts[0].file;
      newItems.push({
        key: normKey,
        displayText: p.displayText,
        spokenText: p.displayText,
        category: p.category,
        file: parts[0].file,
      });
      return;
    }
    composedCount++;
    newEntries[normKey] = parts;
    newItems.push({
      key: normKey,
      displayText: p.displayText,
      spokenText: p.displayText,
      category: p.category,
      file: parts[0].file,
      parts,
    });
  };

  for (const p of phrases) {
    const normKey = normalizeTtsKey(p.key);
    if (!normKey) continue;
    if (seenKeys.has(normKey)) {
      dedupedPunctCount++;
      continue;
    }
    const text = p.displayText.trim();

    // 1. word category: "Слово, X." and "У слові X."
    if (p.category === 'word') {
      let m;
      if ((m = text.match(/^Слово,\s*(.+?)[.!]*$/))) {
        const w = getWordPart(m[1]);
        if (w) {
          recordComposed(normKey, p, [
            { file: PART_SLOVO, gapMs: 85 },
            { file: w },
          ]);
          continue;
        }
      }
      if ((m = text.match(/^У слові\s+(.+?)[.!]*$/))) {
        const w = getWordPart(m[1]);
        if (w) {
          recordComposed(normKey, p, [
            { file: PART_U_SLOVI, gapMs: 40 },
            { file: w },
          ]);
          continue;
        }
      }
    }

    // 2. word_hint_contains: "У слові X немає літери И." / "немає м’якого знака."
    if (p.category === 'word_hint_contains') {
      const m = text.match(/^У слові\s+(.+?)\s+(немає літери И|немає м’якого знака)[.!]*$/);
      if (m) {
        const w = getWordPart(m[1]);
        if (w) {
          recordComposed(normKey, p, [
            { file: PART_U_SLOVI, gapMs: 40 },
            { file: w, gapMs: 45 },
            { file: m[2].includes('И') ? PART_NEMA_Y : PART_NEMA_MZ },
          ]);
          continue;
        }
      }
    }

    // 3. word_hint: "Це X, на літеру L."
    if (p.category === 'word_hint') {
      const m = text.match(/^Це\s+(.+?),\s*на літеру\s+(.+?)[.!]*$/);
      if (m) {
        const w = getWordPart(m[1]);
        const lt = getLetterPart(m[2]);
        if (w && lt) {
          recordComposed(normKey, p, [
            { file: PART_CE, gapMs: 40 },
            { file: w, gapMs: 95 },
            { file: PART_NA_LITERU, gapMs: 45 },
            { file: lt },
          ]);
          continue;
        }
      }
    }

    // 4. host_prep: "Це X! Вибери потрібну літеру!" / "Прибери зайві літери!"
    if (p.category === 'host_prep') {
      const m = text.match(/^Це\s+(.+?)!\s*(Вибери потрібну літеру|Прибери зайві літери)[.!]*$/);
      if (m) {
        const w = getWordPart(m[1]);
        if (w) {
          recordComposed(normKey, p, [
            { file: PART_CE, gapMs: 40 },
            { file: w, gapMs: 145 },
            { file: m[2].startsWith('Вибери') ? PART_VYBERY_LIT : PART_PRYBERY_LIT },
          ]);
          continue;
        }
      }
    }

    // 5. host_prep_pair: "<Host> готує для <Guest> улюблене частування!"
    if (p.category === 'host_prep_pair') {
      const m = text.match(/^(.+?)\s+готує для\s+(.+?)\s+улюблене частування[.!]*$/);
      if (m) {
        const hostPrefix = registerSynthPart(
          `hp_host:${m[1]}`,
          applyWordOverrides(`${m[1]} готує для`, overrides)
        );
        const guestGen = registerSynthPart(
          `hp_guest:${m[2]}`,
          applyWordOverrides(m[2], overrides)
        );
        recordComposed(normKey, p, [
          { file: hostPrefix, gapMs: 35 },
          { file: guestGen, gapMs: 45 },
          { file: PART_ULIUBLENE },
        ]);
        continue;
      }
    }

    // 6. syllables & syllables_gift: "Додай склади, ...: <Target>!"
    if (p.category === 'syllables' || p.category === 'syllables_gift') {
      const idx = text.indexOf(':');
      if (idx !== -1) {
        const prefixText = text.slice(0, idx + 1).trim();
        const tailText = text.slice(idx + 1).trim();
        const prefixPart = registerSynthPart(
          `syl_pre:${prefixText}`,
          applyWordOverrides(prefixText, overrides)
        );
        const tailPart = getTailPart(tailText);
        recordComposed(normKey, p, [
          { file: prefixPart, gapMs: 120 },
          { file: tailPart },
        ]);
        continue;
      }
    }

    // 7. celebrate_gift: "Це <Gift>!"
    if (p.category === 'celebrate_gift') {
      const tailText = text.replace(/^Це\s+/, '').replace(/[.!]+$/, '').trim();
      const tailPart = getTailPart(tailText);
      recordComposed(normKey, p, [
        { file: PART_CE, gapMs: 40 },
        { file: tailPart },
      ]);
      continue;
    }

    // 8. letter: "Літера L.", "Це літера L.", "Шукаймо слова на літеру L!", "Усі малюнки на літеру L знайдено!"
    if (p.category === 'letter') {
      let m;
      if ((m = text.match(/^Літера\s+(.+?)[.!]*$/))) {
        const lt = getLetterPart(m[1]);
        if (lt) {
          recordComposed(normKey, p, [
            { file: PART_LITERA, gapMs: 45 },
            { file: lt },
          ]);
          continue;
        }
      }
      if ((m = text.match(/^Це літера\s+(.+?)[.!]*$/))) {
        const lt = getLetterPart(m[1]);
        if (lt) {
          recordComposed(normKey, p, [
            { file: PART_CE_LITERA, gapMs: 45 },
            { file: lt },
          ]);
          continue;
        }
      }
      if ((m = text.match(/^Шукаймо слова на літеру\s+(.+?)[.!]*$/))) {
        const lt = getLetterPart(m[1]);
        if (lt) {
          recordComposed(normKey, p, [
            { file: PART_SHUKAIMO_LIT, gapMs: 45 },
            { file: lt },
          ]);
          continue;
        }
      }
      if ((m = text.match(/^Усі малюнки на літеру\s+(.+?)\s+знайдено[.!]*$/))) {
        const lt = getLetterPart(m[1]);
        if (lt) {
          recordComposed(normKey, p, [
            { file: PART_USI_MAL, gapMs: 45 },
            { file: lt, gapMs: 55 },
            { file: PART_ZNAIDENO },
          ]);
          continue;
        }
      }
    }

    // 9. compare: "A менше ніж B!", "A більше ніж B!", "Порівну, по N!"
    if (p.category === 'compare') {
      let m;
      if ((m = text.match(/^(\d+)\s+(менше ніж|більше ніж)\s+(\d+)[.!]*$/))) {
        const n1 = getNumberPart(m[1]);
        const n2 = getNumberPart(m[3]);
        if (n1 && n2) {
          recordComposed(normKey, p, [
            { file: n1, gapMs: 35 },
            { file: m[2].startsWith('менше') ? PART_MENShE_NIZH : PART_BILShE_NIZH, gapMs: 35 },
            { file: n2 },
          ]);
          continue;
        }
      }
      if ((m = text.match(/^Порівну,\s*по\s+(\d+)[.!]*$/))) {
        const n1 = getNumberPart(m[1]);
        if (n1) {
          recordComposed(normKey, p, [
            { file: PART_PORIVNU_PO, gapMs: 35 },
            { file: n1 },
          ]);
          continue;
        }
      }
    }

    // 10. fair_share: "Кожному по A, і залишилось B!"
    if (p.category === 'fair_share') {
      const m = text.match(/^Кожному по\s+(\d+),\s*і залишилось\s+(\d+)[.!]*$/);
      if (m) {
        const n1 = getNumberPart(m[1]);
        const n2 = getNumberPart(m[2]);
        if (n1 && n2) {
          recordComposed(normKey, p, [
            { file: PART_KOZHNOMU_PO, gapMs: 35 },
            { file: n1, gapMs: 85 },
            { file: PART_I_ZALYSHYLOS, gapMs: 35 },
            { file: n2 },
          ]);
          continue;
        }
      }
    }

    // 11. missing_number / number: "Це число X" and "І число, X."
    if (p.category === 'missing_number' || p.category === 'number') {
      let m;
      if ((m = text.match(/^Це число\s+(.+?)[.!]*$/))) {
        const n = getNumberPart(m[1]);
        if (n) {
          recordComposed(normKey, p, [
            { file: PART_CE_CHYSLO, gapMs: 40 },
            { file: n },
          ]);
          continue;
        }
      }
      if ((m = text.match(/^І число,\s*(.+?)[.!]*$/))) {
        const n = getNumberPart(m[1]);
        if (n) {
          recordComposed(normKey, p, [
            { file: PART_I_CHYSLO, gapMs: 85 },
            { file: n },
          ]);
          continue;
        }
      }
    }

    // 12. Solo clips shared by sequences: reuse their single trimmed parts/ file directly (no duplicate root copy)
    if (
      p.category === 'word' &&
      !text.startsWith('Слово,') &&
      !text.startsWith('У слові ')
    ) {
      const w = getWordPart(text);
      if (w) {
        recordComposed(normKey, p, [{ file: w }]);
        continue;
      }
    }
    if (p.category === 'treat') {
      const w = getWordPart(text);
      if (w) {
        recordComposed(normKey, p, [{ file: w }]);
        continue;
      }
    }
    if (p.category === 'letter_solo') {
      const lt = getLetterPart(text);
      if (lt) {
        recordComposed(normKey, p, [{ file: lt }]);
        continue;
      }
    }
    if (p.category === 'number' && !text.includes(' ') && !text.includes(',')) {
      const n = getNumberPart(text);
      if (n) {
        recordComposed(normKey, p, [{ file: n }]);
        continue;
      }
    }

    // Default: keep existing single MP3 file untouched
    const existing = getOldFile(p.key);
    if (!existing) {
      console.warn(`  [WARN] Missing old file for key: ${p.key}`);
      continue;
    }
    recordSingle(normKey, p, existing);
  }

  // Synthesize only unique missing reusable parts
  console.log(
    `Reusable parts to synthesize: ${synthQueue.length} | Composed phrases: ${composedCount} | Punct dupes merged: ${dedupedPunctCount}`
  );
  if (synthQueue.length > 0) {
    const { MsEdgeTTS, OUTPUT_FORMAT } = loadMsEdgeTts();
    let cursor = 0;
    let done = 0;
    let failed = 0;
    const worker = async () => {
      while (true) {
        const idx = cursor++;
        if (idx >= synthQueue.length) return;
        const job = synthQueue[idx];
        try {
          await synthesizePartWithRetry(MsEdgeTTS, OUTPUT_FORMAT, job.spokenText, prosody, job.absDst);
        } catch (err) {
          failed++;
          console.error(`  [ERR] ${job.id} "${job.spokenText}": ${err?.message ?? err}`);
        }
        done++;
        if (done % 20 === 0 || done === synthQueue.length) {
          console.log(`  Parts progress: ${done}/${synthQueue.length} (failed: ${failed})`);
        }
      }
    };
    await Promise.all(Array.from({ length: 5 }, () => worker()));
    if (failed > 0) {
      throw new Error(`${failed} reusable parts failed to synthesize; aborting before deleting old MP3s.`);
    }
  }

  // Verify every single manifest entry exists and is non-empty before removing any old files
  const referencedParts = new Set();
  for (const [key, val] of Object.entries(newEntries)) {
    if (typeof val === 'string') {
      const clean = stripQuery(val);
      const f = path.join(OUT_DIR, clean);
      if (!fs.existsSync(f) || fs.statSync(f).size < 200) {
        throw new Error(`Missing single file for "${key}": ${val}`);
      }
      if (clean.startsWith('parts/')) {
        referencedParts.add(path.basename(clean));
      }
    } else {
      for (const part of val) {
        const f = path.join(OUT_DIR, stripQuery(part.file));
        if (!fs.existsSync(f) || fs.statSync(f).size < 200) {
          throw new Error(`Missing part file for "${key}": ${part.file}`);
        }
        referencedParts.add(path.basename(part.file));
      }
    }
  }

  // Remove orphaned root MP3s and orphaned part MP3s
  let removedRoot = 0;
  for (const f of fs.readdirSync(OUT_DIR)) {
    if (f.endsWith('.mp3') && !keptRootFiles.has(f)) {
      fs.rmSync(path.join(OUT_DIR, f), { force: true });
      removedRoot++;
    }
  }
  let removedParts = 0;
  for (const f of fs.readdirSync(PARTS_DIR)) {
    if (f.endsWith('.mp3') && !referencedParts.has(f)) {
      fs.rmSync(path.join(PARTS_DIR, f), { force: true });
      removedParts++;
    }
  }

  // Write compacted manifest.json and catalog.json
  const generatedAt = new Date().toISOString();
  fs.writeFileSync(
    MANIFEST_PATH,
    JSON.stringify({
      version: 2,
      voice: VOICE_NAME,
      voiceLabel: VOICE_LABEL,
      generatedAt,
      entries: newEntries,
    }),
    'utf8'
  );
  fs.writeFileSync(
    CATALOG_PATH,
    JSON.stringify({
      version: 2,
      voice: VOICE_NAME,
      voiceLabel: VOICE_LABEL,
      generatedAt,
      items: newItems,
    }),
    'utf8'
  );

  // Also deduplicate scripts/tts-phrases.json to match normalized keys cleanly
  const dedupedPhrases = [];
  const pSeen = new Set();
  for (const p of phrases) {
    const nk = normalizeTtsKey(p.key);
    if (!nk || pSeen.has(nk)) continue;
    pSeen.add(nk);
    dedupedPhrases.push({ ...p, key: nk });
  }
  fs.writeFileSync(PHRASES_PATH, JSON.stringify(dedupedPhrases, null, 2), 'utf8');

  const after = getFolderStats(OUT_DIR);
  const savedMB = ((before.bytes - after.bytes) / 1048576).toFixed(2);
  const pct = (((before.bytes - after.bytes) / before.bytes) * 100).toFixed(1);
  console.log(
    `AFTER:  ${after.files} MP3 files, ${(after.bytes / 1048576).toFixed(2)} MB (saved ${savedMB} MB / ${pct}%)`
  );
  console.log(
    `Removed ${removedRoot} composite root MP3s, ${removedParts} unused part MP3s. Manifest keys: ${Object.keys(newEntries).length}`
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
