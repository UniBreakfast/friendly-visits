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
const MANIFEST_PATH = path.join(OUT_DIR, 'manifest.json');
const CATALOG_PATH = path.join(OUT_DIR, 'catalog.json');
const META_PATH = path.resolve('scripts/tts-generated-meta.json');
const HARD_G_DIR = path.resolve('scripts/tts-hard-g');

const require = createRequire(import.meta.url);

function loadMsEdgeTts() {
  for (const candidate of ['/tmp/tts-gen/node_modules/msedge-tts', 'msedge-tts']) {
    try {
      return require(candidate);
    } catch {
      // try next candidate
    }
  }
  throw new Error(
    'msedge-tts not found. Install it temporarily with: npm --prefix /tmp/tts-gen install --no-save msedge-tts'
  );
}

function escapeRegExp(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

const BOOSTED_LETTER_NAMES = new Set([
  'А', 'Бе', 'Ве', 'Ге', 'Де', 'Е', 'Ел', 'Ем', 'Ен', 'Ер', 'Ес', 'Еф',
  'Є', 'Же', 'Зе', 'И', 'І', 'Ї', 'Йот', 'Ка', 'О', 'Пе', 'Те', 'У',
  'Ха', 'Це', 'Че', 'Ша', 'Ща', 'Ю', 'Я',
]);

const ISOLATED_LETTER_END_RE =
  /((?:\[лі\]\{те\}р(?:а|у|и|ою)|\[лі\]\{терою\}|літер(?:а|у|и|ою)|Літера))(?:,\s*\|\||,)?\s+([\p{L}’']+)([.!])$/u;
const ISOLATED_LETTER_FOUND_RE =
  /((?:\[лі\]\{те\}р(?:у|ою)|\[лі\]\{терою\}|літер(?:у|ою)))(?:,\s*\|\||,)?\s+([\p{L}’']+)\s+(знайдено!)$/u;

function boostIsolatedLetter(text) {
  let out = text.replace(ISOLATED_LETTER_END_RE, (full, prefix, letter, punct) => {
    if (!BOOSTED_LETTER_NAMES.has(letter)) return full;
    return `${prefix}, || [[L:${letter}]]${punct}`;
  });
  out = out.replace(ISOLATED_LETTER_FOUND_RE, (full, prefix, letter, tail) => {
    if (!BOOSTED_LETTER_NAMES.has(letter)) return full;
    return `${prefix}, || [[L:${letter}]] || ${tail}`;
  });
  return out;
}

function applyOverrides(displayText, overrides) {
  const phraseMap = overrides?.phraseOverrides ?? {};
  if (Object.prototype.hasOwnProperty.call(phraseMap, displayText)) {
    return boostIsolatedLetter(phraseMap[displayText]);
  }

  let text = displayText;
  const wordMap = overrides?.wordOverrides ?? {};
  for (const [from, to] of Object.entries(wordMap)) {
    if (!from) continue;
    // Match whole Ukrainian word boundaries (including combining stress marks)
    const re = new RegExp(`(?<![\\p{L}\\u0301])${escapeRegExp(from)}(?![\\p{L}\\u0301])`, 'gu');
    text = text.replace(re, to);
  }
  return boostIsolatedLetter(text);
}

function escapeXml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

const DEFAULT_PROSODY = {
  pitch: '+4st',
  volume: '+30%',
  rate: '-20%',
};

const DEFAULT_UNSTRESSED_PROSODY = {
  pitch: '-3st',
  volume: '-20%',
  rate: '+18%',
};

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
  // Standalone isolated letter names: emphasize via volume and slower rate at NATURAL pitch
  // (avoid +4st pitch shift, which sounds squeaky when there are no surrounding words in the chunk).
  const isolatedLetterMatch = markedText.trim().match(/^\[\[L:([\p{L}’']+)\]\]([.!]?)$/u);
  if (isolatedLetterMatch) {
    const [, letter, punct] = isolatedLetterMatch;
    // Edge TTS uk-UA-OstapNeural reads isolated "Ка." as "Ке"; rate='-35%' + '!' gives a clear natural "Ка".
    const effectiveRate = letter === 'Ка' ? '-35%' : prosody.stress.rate;
    const effectivePunct = letter === 'Ка' ? '!' : punct;
    return `<speak version='1.0' xmlns='http://www.w3.org/2001/10/synthesis' xml:lang='uk-UA'><voice name='${VOICE_NAME}'><prosody volume='${escapeXml(prosody.stress.volume)}' rate='${escapeXml(effectiveRate)}'>${escapeXml(letter)}</prosody>${effectivePunct}</voice></speak>`;
  }

  const stressedMatches = markedText.match(/\[[^\]]+\]/g) ?? [];
  const unstressedMatches = markedText.match(/\{[^}]+\}/g) ?? [];
  // Edge ReadAloud allows at most 2 <prosody> tags per SSML request.
  let inner;
  if (unstressedMatches.length > 0 && stressedMatches.length + unstressedMatches.length <= 2) {
    inner = escapeXml(markedText)
      .replace(/\{([^}]+)\}/g, (_, part) => prosodyTag(part, prosody.unstressed))
      .replace(/\[([^\]]+)\]/g, (_, syl) => prosodyTag(syl, prosody.stress));
  } else if (stressedMatches.length === 1 && unstressedMatches.length === 0) {
    // For a single marked word we boost [stressed] AND automatically lower the longer
    // unstressed side of that same word so the user never has to specify the wrong syllable.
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

function readJsonOr(filePath, fallback) {
  try {
    if (!fs.existsSync(filePath)) return fallback;
    return JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } catch {
    return fallback;
  }
}

async function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function synthesizeSingleChunk(MsEdgeTTS, OUTPUT_FORMAT, text, prosody, chunkDir, outFile) {
  const prebuiltMatch = text.trim().match(/^\[\[g:([a-z]+)\]\][.,!?]?$/);
  if (prebuiltMatch) {
    const clipPath = path.join(HARD_G_DIR, `${prebuiltMatch[1]}.mp3`);
    if (!fs.existsSync(clipPath)) {
      throw new Error(`Missing hard-G clip: ${clipPath}`);
    }
    fs.copyFileSync(clipPath, outFile);
    return;
  }
  fs.mkdirSync(chunkDir, { recursive: true });
  let tts = null;
  try {
    tts = new MsEdgeTTS();
    await tts.setMetadata(VOICE_NAME, OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3);
    const res = hasProsodyMarkup(text)
      ? await tts.rawToFile(chunkDir, buildProsodySsml(text, prosody))
      : await tts.toFile(chunkDir, text);
    if (!res?.audioFilePath || !fs.existsSync(res.audioFilePath)) {
      throw new Error('Empty TTS output');
    }
    const stat = fs.statSync(res.audioFilePath);
    if (stat.size < 200) {
      throw new Error(`Suspiciously small MP3 (${stat.size} bytes)`);
    }
    fs.renameSync(res.audioFilePath, outFile);
  } finally {
    try {
      tts?.close();
    } catch {
      // ignore close errors
    }
  }
}

async function synthesizeOne(MsEdgeTTS, OUTPUT_FORMAT, text, prosody, targetPath) {
  const tmpDir = path.join(
    OUT_DIR,
    `.tmp_${process.pid}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`
  );
  fs.mkdirSync(tmpDir, { recursive: true });
  try {
    const parts = text.split(/\s*\|\|\s*/).map((s) => s.trim()).filter(Boolean);
    if (parts.length <= 1) {
      await synthesizeSingleChunk(MsEdgeTTS, OUTPUT_FORMAT, text, prosody, path.join(tmpDir, 'c0'), targetPath);
      return;
    }

    const chunkFiles = [];
    for (let i = 0; i < parts.length; i++) {
      const chunkFile = path.join(tmpDir, `part_${i}.mp3`);
      await synthesizeSingleChunk(MsEdgeTTS, OUTPUT_FORMAT, parts[i], prosody, path.join(tmpDir, `c${i}`), chunkFile);
      chunkFiles.push(chunkFile);
    }

    // Trim leading/trailing silence at splice boundaries and join with a soft 35ms gap
    const inputs = [];
    const filterParts = [];
    const concatRefs = [];
    for (let i = 0; i < chunkFiles.length; i++) {
      inputs.push('-i', chunkFiles[i]);
      const trimSteps = [];
      if (i > 0) {
        trimSteps.push('silenceremove=start_periods=1:start_threshold=-42dB:start_silence=0.015');
      }
      if (i < chunkFiles.length - 1) {
        trimSteps.push('areverse,silenceremove=start_periods=1:start_threshold=-42dB:start_silence=0.015,areverse');
      }
      const chain = trimSteps.length > 0 ? trimSteps.join(',') : 'anull';
      filterParts.push(`[${i}:a]${chain},aformat=sample_rates=24000:channel_layouts=mono[a${i}]`);
      concatRefs.push(`[a${i}]`);
      if (i < chunkFiles.length - 1) {
        const endChar = parts[i].slice(-1);
        const gapSec =
          endChar === '!' || endChar === '.' || endChar === '?'
            ? '0.14'
            : endChar === ',' || endChar === ':'
              ? '0.09'
              : '0.035';
        filterParts.push(`aevalsrc=0:s=24000:d=${gapSec}[g${i}]`);
        concatRefs.push(`[g${i}]`);
      }
    }
    const filterGraph = `${filterParts.join(';')};${concatRefs.join('')}concat=n=${concatRefs.length}:v=0:a=1[out]`;
    execFileSync(
      'ffmpeg',
      ['-y', '-loglevel', 'error', ...inputs, '-filter_complex', filterGraph, '-map', '[out]', '-ar', '24000', '-ac', '1', '-b:a', '48k', targetPath],
      { stdio: 'pipe' }
    );
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

async function synthesizeWithRetry(MsEdgeTTS, OUTPUT_FORMAT, text, prosody, targetPath, maxRetries = 4) {
  let lastErr;
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      await synthesizeOne(MsEdgeTTS, OUTPUT_FORMAT, text, prosody, targetPath);
      return;
    } catch (err) {
      lastErr = err;
      if (attempt < maxRetries) {
        await sleep(600 * attempt);
      }
    }
  }
  throw lastErr;
}

function shortHash(text) {
  return crypto.createHash('sha1').update(text).digest('hex').slice(0, 6);
}

function saveManifestAndMeta(phrases, meta, onlyVoice = VOICE_NAME) {
  const entries = {};
  const items = [];
  for (const p of phrases) {
    if (fs.existsSync(path.join(OUT_DIR, p.file))) {
      const spokenText = meta.files[p.file]?.spokenText ?? p.displayText;
      const sig = meta.files[p.file]?.sig ?? spokenText;
      const versionedFile =
        spokenText !== p.displayText ? `${p.file}?v=${shortHash(sig)}` : p.file;
      entries[p.key] = versionedFile;
      items.push({
        key: p.key,
        displayText: p.displayText,
        spokenText,
        category: p.category,
        file: versionedFile,
      });
    }
  }
  const generatedAt = new Date().toISOString();
  const manifest = {
    version: 1,
    voice: onlyVoice,
    voiceLabel: VOICE_LABEL,
    generatedAt,
    entries,
  };
  const catalog = {
    version: 1,
    voice: onlyVoice,
    voiceLabel: VOICE_LABEL,
    generatedAt,
    items,
  };
  fs.writeFileSync(MANIFEST_PATH, JSON.stringify(manifest), 'utf8');
  fs.writeFileSync(CATALOG_PATH, JSON.stringify(catalog), 'utf8');
  fs.writeFileSync(META_PATH, JSON.stringify(meta, null, 2), 'utf8');
}

async function main() {
  const args = process.argv.slice(2);
  const forceAll = args.includes('--force');
  const matchArg = args.find((a) => a.startsWith('--match='));
  const matchFilter = matchArg ? matchArg.slice('--match='.length).toLowerCase() : null;
  const concurrencyArg = args.find((a) => a.startsWith('--concurrency='));
  const concurrency = Math.max(
    1,
    Math.min(10, Number(concurrencyArg?.slice('--concurrency='.length) ?? 6))
  );

  const phrases = readJsonOr(PHRASES_PATH, []);
  if (!Array.isArray(phrases) || phrases.length === 0) {
    throw new Error('scripts/tts-phrases.json is missing or empty. Run npx tsx scripts/extract-tts-phrases.ts first.');
  }
  const overrides = readJsonOr(OVERRIDES_PATH, { wordOverrides: {}, phraseOverrides: {} });
  const prosody = getProsodyConfig(overrides);
  const prosodySig = `${prosody.stress.pitch}|${prosody.stress.volume}|${prosody.stress.rate}::${prosody.unstressed.pitch}|${prosody.unstressed.volume}|${prosody.unstressed.rate}`;
  const prevMeta = readJsonOr(META_PATH, { voice: VOICE_NAME, files: {} });
  const meta = {
    voice: VOICE_NAME,
    files: prevMeta.voice === VOICE_NAME && prevMeta.files ? { ...prevMeta.files } : {},
  };

  fs.mkdirSync(OUT_DIR, { recursive: true });

  // Clean up orphaned MP3s no longer in tts-phrases.json
  const activeFiles = new Set(phrases.map((p) => p.file));
  let removedOrphans = 0;
  for (const existing of fs.readdirSync(OUT_DIR)) {
    if (existing.endsWith('.mp3') && !activeFiles.has(existing)) {
      fs.rmSync(path.join(OUT_DIR, existing), { force: true });
      delete meta.files[existing];
      removedOrphans++;
    }
  }

  const queue = [];
  for (const p of phrases) {
    const spokenText = applyOverrides(p.displayText, overrides);
    const kaTag = spokenText.includes('[[L:Ка]]') ? '::ka-v2' : '';
    const sig = hasProsodyMarkup(spokenText) ? `${spokenText}::${prosodySig}${kaTag}` : spokenText;
    const targetPath = path.join(OUT_DIR, p.file);
    const matchesFilter = !matchFilter || p.displayText.toLowerCase().includes(matchFilter);
    if (!matchesFilter) continue;

    const prevEntry = meta.files[p.file];
    const prevSig = prevEntry?.sig ?? prevEntry?.spokenText;
    const alreadyValid =
      !forceAll &&
      fs.existsSync(targetPath) &&
      prevSig === sig;

    if (!alreadyValid) {
      queue.push({ ...p, spokenText, sig, targetPath });
    }
  }

  console.log(
    `Voice: ${VOICE_LABEL} (${VOICE_NAME}) | Total phrases: ${phrases.length} | To generate: ${queue.length} | Orphans removed: ${removedOrphans}`
  );

  if (queue.length === 0) {
    saveManifestAndMeta(phrases, meta);
    console.log('Everything is already up to date.');
    return;
  }

  const { MsEdgeTTS, OUTPUT_FORMAT } = loadMsEdgeTts();
  const startedAt = Date.now();
  let done = 0;
  let failed = 0;
  let cursor = 0;
  const errors = [];

  async function worker() {
    while (true) {
      const idx = cursor++;
      if (idx >= queue.length) return;
      const item = queue[idx];
      try {
        await synthesizeWithRetry(MsEdgeTTS, OUTPUT_FORMAT, item.spokenText, prosody, item.targetPath);
        meta.files[item.file] = {
          displayText: item.displayText,
          spokenText: item.spokenText,
          sig: item.sig,
          category: item.category,
        };
      } catch (err) {
        failed++;
        errors.push({ file: item.file, text: item.spokenText, error: String(err?.message ?? err) });
        console.error(`  [ERR] ${item.file} "${item.spokenText}": ${err?.message ?? err}`);
      }
      done++;
      if (done % 50 === 0 || done === queue.length) {
        const elapsedSec = ((Date.now() - startedAt) / 1000).toFixed(1);
        console.log(`  Progress: ${done}/${queue.length} (failed: ${failed}) in ${elapsedSec}s`);
        saveManifestAndMeta(phrases, meta);
      }
    }
  }

  await Promise.all(Array.from({ length: concurrency }, () => worker()));
  saveManifestAndMeta(phrases, meta);

  const elapsedSec = ((Date.now() - startedAt) / 1000).toFixed(1);
  console.log(`\nFinished in ${elapsedSec}s. Generated: ${done - failed}, Failed: ${failed}`);
  if (errors.length > 0) {
    console.error('Failed items:', errors.slice(0, 10));
    process.exitCode = 1;
  }
}

main()
  .then(() => process.exit(process.exitCode ?? 0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
