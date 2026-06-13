/** Minimal stopwatch over an external time source (milliseconds). */
export class Stopwatch {
  private startedAt: number | null = null;

  get running(): boolean {
    return this.startedAt !== null;
  }

  start(now: number): void {
    this.startedAt = now;
  }

  elapsed(now: number): number {
    return this.startedAt === null ? 0 : now - this.startedAt;
  }

  /** Stops and returns the elapsed time. */
  stop(now: number): number {
    const elapsed = this.elapsed(now);
    this.startedAt = null;
    return elapsed;
  }

  cancel(): void {
    this.startedAt = null;
  }
}
