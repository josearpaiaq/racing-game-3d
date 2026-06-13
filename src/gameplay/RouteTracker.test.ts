import { describe, expect, it } from 'vitest';
import { RouteTracker } from './RouteTracker';

describe('RouteTracker', () => {
  it('requires at least two checkpoints', () => {
    expect(() => new RouteTracker(1)).toThrow();
  });

  it('starts when crossing the start checkpoint', () => {
    const tracker = new RouteTracker(3);
    expect(tracker.isActive).toBe(false);
    expect(tracker.cross(0)).toEqual({ kind: 'started' });
    expect(tracker.isActive).toBe(true);
    expect(tracker.nextIndex).toBe(1);
  });

  it('ignores non-start checkpoints while inactive', () => {
    const tracker = new RouteTracker(3);
    expect(tracker.cross(1)).toEqual({ kind: 'ignored' });
    expect(tracker.cross(2)).toEqual({ kind: 'ignored' });
    expect(tracker.isActive).toBe(false);
  });

  it('progresses only through checkpoints in order', () => {
    const tracker = new RouteTracker(4);
    tracker.cross(0);
    expect(tracker.cross(2)).toEqual({ kind: 'ignored' });
    expect(tracker.cross(1)).toEqual({ kind: 'progress', crossed: 1, total: 3 });
    expect(tracker.cross(1)).toEqual({ kind: 'ignored' });
    expect(tracker.cross(3)).toEqual({ kind: 'ignored' });
    expect(tracker.cross(2)).toEqual({ kind: 'progress', crossed: 2, total: 3 });
  });

  it('finishes after the last checkpoint and becomes inactive', () => {
    const tracker = new RouteTracker(3);
    tracker.cross(0);
    tracker.cross(1);
    expect(tracker.cross(2)).toEqual({ kind: 'finished' });
    expect(tracker.isActive).toBe(false);
  });

  it('restarts when crossing the start mid-run', () => {
    const tracker = new RouteTracker(4);
    tracker.cross(0);
    tracker.cross(1);
    expect(tracker.cross(0)).toEqual({ kind: 'restarted' });
    expect(tracker.nextIndex).toBe(1);
  });

  it('can run again after finishing', () => {
    const tracker = new RouteTracker(2);
    tracker.cross(0);
    expect(tracker.cross(1)).toEqual({ kind: 'finished' });
    expect(tracker.cross(0)).toEqual({ kind: 'started' });
  });

  it('abandon deactivates the run', () => {
    const tracker = new RouteTracker(3);
    tracker.cross(0);
    tracker.abandon();
    expect(tracker.isActive).toBe(false);
    expect(tracker.cross(1)).toEqual({ kind: 'ignored' });
  });
});
