export interface TtsSequencePart {
  file: string;
  /** Optional pause in ms AFTER this clip before the next clip starts */
  gapMs?: number;
}

export interface TtsAudioPart {
  url: string;
  gapMs: number;
}

export type TtsManifestEntry = string | TtsSequencePart[];

export interface TtsManifest {
  version: number;
  voice: string;
  voiceLabel: string;
  generatedAt: string;
  /** Map from normalized plain Ukrainian phrase -> relative MP3 filename or gapless sequence of parts under /assets/audio/tts/ */
  entries: Record<string, TtsManifestEntry>;
}

export interface TtsCatalogItem {
  key: string;
  displayText: string;
  spokenText: string;
  category: string;
  file: string;
  parts?: TtsSequencePart[];
}

export interface TtsCatalog {
  version: number;
  voice: string;
  voiceLabel: string;
  generatedAt: string;
  items: TtsCatalogItem[];
}

/**
 * Normalizes a Ukrainian speech chunk into a stable lookup key independent of
 * browser-TTS stress marks (\u0301), minor pause commas, and interchangeable
 * trailing period/exclamation marks (preserving '?' for questions).
 */
export function normalizeTtsKey(text: string): string {
  return text
    .replace(/\u0301/g, '')
    .replace(/,/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/[.!]+$/g, '')
    .trim();
}

function lookupManifestEntry(
  manifest: TtsManifest | null,
  rawChunk: string
): TtsManifestEntry | null {
  if (!manifest) return null;
  const key = normalizeTtsKey(rawChunk);
  if (!key) return null;
  return manifest.entries[key] ?? null;
}

export function resolveTtsAudioParts(
  manifest: TtsManifest | null,
  rawChunk: string
): TtsAudioPart[] | null {
  const entry = lookupManifestEntry(manifest, rawChunk);
  if (!entry) return null;
  if (typeof entry === 'string') {
    return [{ url: `/assets/audio/tts/${entry}`, gapMs: 0 }];
  }
  if (!Array.isArray(entry) || entry.length === 0) return null;
  return entry.map((part) => ({
    url: `/assets/audio/tts/${part.file}`,
    gapMs: part.gapMs ?? 0,
  }));
}

export function resolveTtsAudioUrl(
  manifest: TtsManifest | null,
  rawChunk: string
): string | null {
  const parts = resolveTtsAudioParts(manifest, rawChunk);
  if (!parts || parts.length === 0) return null;
  return parts[0].url;
}
