/**
 * Fixed-timestep update loop with variable-rate rendering. The render
 * callback receives the interpolation factor between the last two physics
 * states.
 */
export class GameLoop {
  private accumulator = 0;
  private lastTime: number | null = null;
  private rafId: number | null = null;

  constructor(
    private readonly fixedDt: number,
    private readonly update: (dt: number) => void,
    private readonly render: (alpha: number, frameDt: number) => void,
  ) {}

  start(): void {
    const frame = (timeMs: number) => {
      const time = timeMs / 1000;
      // Cap the frame delta so a background tab doesn't trigger a physics avalanche.
      const frameDt = Math.min(this.lastTime === null ? this.fixedDt : time - this.lastTime, 0.25);
      this.lastTime = time;

      this.accumulator += frameDt;
      while (this.accumulator >= this.fixedDt) {
        this.update(this.fixedDt);
        this.accumulator -= this.fixedDt;
      }

      this.render(this.accumulator / this.fixedDt, frameDt);
      this.rafId = requestAnimationFrame(frame);
    };
    this.rafId = requestAnimationFrame(frame);
  }

  stop(): void {
    if (this.rafId !== null) cancelAnimationFrame(this.rafId);
    this.rafId = null;
    this.lastTime = null;
    this.accumulator = 0;
  }
}
