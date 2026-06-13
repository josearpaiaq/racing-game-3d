import { describe, expect, it } from 'vitest';
import { Stopwatch } from './Stopwatch';

describe('Stopwatch', () => {
  it('reports zero elapsed when not running', () => {
    const watch = new Stopwatch();
    expect(watch.running).toBe(false);
    expect(watch.elapsed(1000)).toBe(0);
  });

  it('measures elapsed time from start', () => {
    const watch = new Stopwatch();
    watch.start(1000);
    expect(watch.running).toBe(true);
    expect(watch.elapsed(1500)).toBe(500);
    expect(watch.elapsed(3000)).toBe(2000);
  });

  it('stop returns elapsed and resets', () => {
    const watch = new Stopwatch();
    watch.start(1000);
    expect(watch.stop(4250)).toBe(3250);
    expect(watch.running).toBe(false);
    expect(watch.elapsed(5000)).toBe(0);
  });

  it('restarting resets the origin', () => {
    const watch = new Stopwatch();
    watch.start(1000);
    watch.start(2000);
    expect(watch.elapsed(2500)).toBe(500);
  });

  it('cancel discards the run', () => {
    const watch = new Stopwatch();
    watch.start(1000);
    watch.cancel();
    expect(watch.running).toBe(false);
    expect(watch.elapsed(9999)).toBe(0);
  });
});
