export const PROGRESS_EXPORT_STORAGE_KEYS = [
  'zviryata_v_gosti_progress_v1',
  'friendly_visits_coloring_v1',
  'friendly_visits_coloring_custom_colors_v1',
  'zviryata_v_gosti_session_v1',
  'zviryata_v_gosti_visit_draft_v1',
  'zviryata_v_gosti_puzzle_drafts_v1',
  'zviryata_v_gosti_audio_settings_v1',
  'zviryata_v_gosti_recent_music_v1',
] as const;

export type ProgressExportStorageKey = (typeof PROGRESS_EXPORT_STORAGE_KEYS)[number];

export interface ProgressExportPayload {
  version: 1;
  app: 'friendly-visits';
  exportedAt: string;
  storage: Partial<Record<ProgressExportStorageKey, unknown>>;
}

export function buildProgressExportPayload(
  storage: Pick<Storage, 'getItem'>,
  now: Date = new Date()
): ProgressExportPayload {
  const data: Partial<Record<ProgressExportStorageKey, unknown>> = {};

  for (const key of PROGRESS_EXPORT_STORAGE_KEYS) {
    const raw = storage.getItem(key);
    if (raw === null) continue;
    try {
      data[key] = JSON.parse(raw);
    } catch {
      data[key] = raw;
    }
  }

  return {
    version: 1,
    app: 'friendly-visits',
    exportedAt: now.toISOString(),
    storage: data,
  };
}

export function buildProgressExportFilename(now: Date = new Date()): string {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `friendly-visits-${year}-${month}-${day}.json`;
}

export function downloadProgressJson(now: Date = new Date()): boolean {
  if (typeof window === 'undefined' || typeof document === 'undefined' || !window.localStorage) {
    return false;
  }

  try {
    const payload = buildProgressExportPayload(window.localStorage, now);
    const json = JSON.stringify(payload, null, 2);
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = buildProgressExportFilename(now);
    link.style.display = 'none';
    link.setAttribute('data-app-owned', 'true');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.setTimeout(() => {
      URL.revokeObjectURL(url);
    }, 1000);
    return true;
  } catch {
    return false;
  }
}

export type ProgressImportFailureReason =
  | 'invalid_json'
  | 'invalid_format'
  | 'invalid_progress'
  | 'empty_storage';

export type ProgressImportData = Partial<Record<ProgressExportStorageKey, unknown>>;

export type ProgressImportResult =
  | { ok: true; data: ProgressImportData; keysCount: number }
  | { ok: false; reason: ProgressImportFailureReason };

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function parseAndValidateProgressImport(rawText: string): ProgressImportResult {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    return { ok: false, reason: 'invalid_json' };
  }

  if (!isPlainObject(parsed)) {
    return { ok: false, reason: 'invalid_format' };
  }
  if (parsed.app !== undefined && parsed.app !== 'friendly-visits') {
    return { ok: false, reason: 'invalid_format' };
  }
  if (parsed.version !== undefined && parsed.version !== 1) {
    return { ok: false, reason: 'invalid_format' };
  }
  if (!isPlainObject(parsed.storage)) {
    return { ok: false, reason: 'invalid_format' };
  }

  const storageObj = parsed.storage;
  const data: ProgressImportData = {};
  let keysCount = 0;

  for (const key of PROGRESS_EXPORT_STORAGE_KEYS) {
    if (!Object.prototype.hasOwnProperty.call(storageObj, key)) continue;
    const value = storageObj[key];
    if (value === undefined) continue;
    if (key === 'zviryata_v_gosti_progress_v1' && !isPlainObject(value)) {
      return { ok: false, reason: 'invalid_progress' };
    }
    data[key] = value;
    keysCount += 1;
  }

  if (keysCount === 0) {
    return { ok: false, reason: 'empty_storage' };
  }

  return { ok: true, data, keysCount };
}

export function applyProgressImportToStorage(
  data: ProgressImportData,
  storage: Pick<Storage, 'setItem' | 'removeItem'>
): void {
  for (const key of PROGRESS_EXPORT_STORAGE_KEYS) {
    if (Object.prototype.hasOwnProperty.call(data, key) && data[key] !== undefined) {
      const value = data[key];
      storage.setItem(key, typeof value === 'string' ? value : JSON.stringify(value));
    } else {
      storage.removeItem(key);
    }
  }
}
