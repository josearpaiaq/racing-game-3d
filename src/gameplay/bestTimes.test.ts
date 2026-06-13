import { describe, expect, it } from 'vitest';
import { formatTime, KeyValueStore, loadBestTime, recordTime } from './bestTimes';

function memoryStore(): KeyValueStore {
  const map = new Map<string, string>();
  return {
    getItem: (key) => map.get(key) ?? null,
    setItem: (key, value) => void map.set(key, value),
  };
}

describe('bestTimes', () => {
  it('returns null when there is no stored time', () => {
    expect(loadBestTime(memoryStore(), 'route-a')).toBeNull();
  });

  it('records the first time as an improvement', () => {
    const store = memoryStore();
    expect(recordTime(store, 'route-a', 61500)).toEqual({ improved: true, best: 61500 });
    expect(loadBestTime(store, 'route-a')).toBe(61500);
  });

  it('keeps the best time when the new one is slower', () => {
    const store = memoryStore();
    recordTime(store, 'route-a', 60000);
    expect(recordTime(store, 'route-a', 65000)).toEqual({ improved: false, best: 60000 });
    expect(loadBestTime(store, 'route-a')).toBe(60000);
  });

  it('replaces the best time when the new one is faster', () => {
    const store = memoryStore();
    recordTime(store, 'route-a', 60000);
    expect(recordTime(store, 'route-a', 58250)).toEqual({ improved: true, best: 58250 });
    expect(loadBestTime(store, 'route-a')).toBe(58250);
  });

  it('keeps times per route independent', () => {
    const store = memoryStore();
    recordTime(store, 'route-a', 60000);
    recordTime(store, 'route-b', 30000);
    expect(loadBestTime(store, 'route-a')).toBe(60000);
    expect(loadBestTime(store, 'route-b')).toBe(30000);
  });

  it('ignores corrupted stored values', () => {
    const store = memoryStore();
    store.setItem('racing3d.bestTime.route-a', 'garbage');
    expect(loadBestTime(store, 'route-a')).toBeNull();
  });
});

describe('formatTime', () => {
  it('formats minutes, seconds and milliseconds', () => {
    expect(formatTime(0)).toBe('0:00.000');
    expect(formatTime(61500)).toBe('1:01.500');
    expect(formatTime(125042)).toBe('2:05.042');
  });

  it('rounds fractional milliseconds and clamps negatives', () => {
    expect(formatTime(999.6)).toBe('0:01.000');
    expect(formatTime(-50)).toBe('0:00.000');
  });
});
