/** Storage-shaped interface so tests can use an in-memory map. */
export interface KeyValueStore {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

const PREFIX = 'racing3d.bestTime.';

export function loadBestTime(store: KeyValueStore, routeId: string): number | null {
  const raw = store.getItem(PREFIX + routeId);
  if (raw === null) return null;
  const value = Number(raw);
  return Number.isFinite(value) && value > 0 ? value : null;
}

/** Records a finished run; persists it only if it beats the stored best. */
export function recordTime(
  store: KeyValueStore,
  routeId: string,
  timeMs: number,
): { improved: boolean; best: number } {
  const best = loadBestTime(store, routeId);
  if (best === null || timeMs < best) {
    store.setItem(PREFIX + routeId, String(timeMs));
    return { improved: true, best: timeMs };
  }
  return { improved: false, best };
}

/** Formats milliseconds as `m:ss.mmm`. */
export function formatTime(ms: number): string {
  const clamped = Math.max(0, Math.round(ms));
  const minutes = Math.floor(clamped / 60000);
  const seconds = Math.floor((clamped % 60000) / 1000);
  const millis = clamped % 1000;
  return `${minutes}:${String(seconds).padStart(2, '0')}.${String(millis).padStart(3, '0')}`;
}
