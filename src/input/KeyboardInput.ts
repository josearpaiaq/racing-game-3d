import { VehicleCommands } from './commands';

const FORWARD_KEYS = ['KeyW', 'ArrowUp'];
const BACKWARD_KEYS = ['KeyS', 'ArrowDown'];
const LEFT_KEYS = ['KeyA', 'ArrowLeft'];
const RIGHT_KEYS = ['KeyD', 'ArrowRight'];
const HANDBRAKE_KEYS = ['Space'];
const RESET_KEYS = ['KeyR'];

const GAME_KEYS = new Set([
  ...FORWARD_KEYS,
  ...BACKWARD_KEYS,
  ...LEFT_KEYS,
  ...RIGHT_KEYS,
  ...HANDBRAKE_KEYS,
  ...RESET_KEYS,
]);

/** Translates keyboard state into vehicle commands. */
export class KeyboardInput {
  private pressed = new Set<string>();
  private resetRequested = false;

  attach(target: Window): void {
    target.addEventListener('keydown', (event) => {
      if (!GAME_KEYS.has(event.code)) return;
      event.preventDefault();
      if (RESET_KEYS.includes(event.code) && !event.repeat) {
        this.resetRequested = true;
      }
      this.pressed.add(event.code);
    });
    target.addEventListener('keyup', (event) => {
      this.pressed.delete(event.code);
    });
    target.addEventListener('blur', () => {
      this.pressed.clear();
    });
  }

  private anyPressed(codes: string[]): boolean {
    return codes.some((code) => this.pressed.has(code));
  }

  read(): VehicleCommands {
    const reset = this.resetRequested;
    this.resetRequested = false;
    return {
      throttle:
        (this.anyPressed(FORWARD_KEYS) ? 1 : 0) - (this.anyPressed(BACKWARD_KEYS) ? 1 : 0),
      steering: (this.anyPressed(LEFT_KEYS) ? 1 : 0) - (this.anyPressed(RIGHT_KEYS) ? 1 : 0),
      handbrake: this.anyPressed(HANDBRAKE_KEYS),
      reset,
    };
  }
}
