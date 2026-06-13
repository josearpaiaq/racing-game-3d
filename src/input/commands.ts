/**
 * Commands a vehicle understands. The vehicle never reads input devices
 * directly; anything (keyboard now, network in phase 2) can produce these.
 */
export interface VehicleCommands {
  /** -1 (full reverse) to 1 (full throttle). */
  throttle: number;
  /** -1 (full right) to 1 (full left). */
  steering: number;
  handbrake: boolean;
  /** One-shot request to put the vehicle back upright. */
  reset: boolean;
}

export function neutralCommands(): VehicleCommands {
  return { throttle: 0, steering: 0, handbrake: false, reset: false };
}
