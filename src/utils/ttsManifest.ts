export interface TtsManifest {
  version: number;
  voice: string;
  voiceLabel: string;
  generatedAt: string;
  /** Map from normalized plain Ukrainian phrase -> relative MP3 filename under /assets/audio/tts/ */
  entries: Record<string, string>;
}

export interface TtsCatalogItem {
  key: string;
  displayText: string;
  spokenText: string;
  category: string;
  file: string;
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
 * browser-TTS stress marks (\u0301) and minor pause commas.
 */
export function normalizeTtsKey(text: string): string {
  return text
    .replace(/\u0301/g, '')
    .replace(/,/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function resolveTtsAudioUrl(
  manifest: TtsManifest | null,
  rawChunk: string
): string | null {
  if (!manifest) return null;
  const key = normalizeTtsKey(rawChunk);
  if (!key) return null;
  const file = manifest.entries[key];
  if (!file) return null;
  return `/assets/audio/tts/${file}`;
}
