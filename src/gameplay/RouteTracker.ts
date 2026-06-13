export type CrossResult =
  | { kind: 'ignored' }
  | { kind: 'started' }
  | { kind: 'restarted' }
  | { kind: 'progress'; crossed: number; total: number }
  | { kind: 'finished' };

/**
 * Pure progression logic for one checkpoint route. Checkpoint 0 starts the
 * run (and restarts it if crossed again mid-run); the rest must be crossed
 * in order. Out-of-order crossings are ignored, as per the design doc.
 */
export class RouteTracker {
  private next = 0;

  constructor(readonly checkpointCount: number) {
    if (checkpointCount < 2) {
      throw new Error('A route needs at least a start and one more checkpoint');
    }
  }

  get isActive(): boolean {
    return this.next > 0;
  }

  /** Index of the checkpoint that should be crossed next. */
  get nextIndex(): number {
    return this.next;
  }

  cross(index: number): CrossResult {
    if (index === 0) {
      const wasActive = this.isActive;
      this.next = 1;
      return { kind: wasActive ? 'restarted' : 'started' };
    }
    if (!this.isActive || index !== this.next) {
      return { kind: 'ignored' };
    }
    this.next += 1;
    if (this.next === this.checkpointCount) {
      this.next = 0;
      return { kind: 'finished' };
    }
    return { kind: 'progress', crossed: index, total: this.checkpointCount - 1 };
  }

  abandon(): void {
    this.next = 0;
  }
}
