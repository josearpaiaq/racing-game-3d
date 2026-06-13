import { formatTime } from '../gameplay/bestTimes';

export interface BestTimeEntry {
  name: string;
  timeMs: number | null;
}

/** HTML/CSS overlay HUD. No UI libraries, plain DOM. */
export class Hud {
  private speedValue = document.querySelector<HTMLElement>('#speed-value')!;
  private runTimer = document.querySelector<HTMLElement>('#run-timer')!;
  private runName = document.querySelector<HTMLElement>('#run-name')!;
  private runTime = document.querySelector<HTMLElement>('#run-time')!;
  private bestTimesList = document.querySelector<HTMLElement>('#best-times-list')!;
  private message = document.querySelector<HTMLElement>('#message')!;
  private messageTimeout: ReturnType<typeof setTimeout> | null = null;

  setSpeed(kmh: number): void {
    this.speedValue.textContent = String(Math.round(kmh));
  }

  showRun(routeName: string): void {
    this.runName.textContent = routeName;
    this.runTimer.classList.remove('hidden');
  }

  setRunTime(elapsedMs: number): void {
    this.runTime.textContent = formatTime(elapsedMs);
  }

  clearRun(): void {
    this.runTimer.classList.add('hidden');
  }

  flashMessage(text: string, durationMs = 2200): void {
    this.message.textContent = text;
    this.message.classList.remove('hidden');
    if (this.messageTimeout) clearTimeout(this.messageTimeout);
    this.messageTimeout = setTimeout(() => this.message.classList.add('hidden'), durationMs);
  }

  setBestTimes(entries: BestTimeEntry[]): void {
    this.bestTimesList.replaceChildren(
      ...entries.map((entry) => {
        const li = document.createElement('li');
        const name = document.createElement('span');
        name.textContent = entry.name;
        const time = document.createElement('span');
        time.textContent = entry.timeMs === null ? '—' : formatTime(entry.timeMs);
        li.append(name, time);
        return li;
      }),
    );
  }
}
