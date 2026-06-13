import RAPIER from '@dimforge/rapier3d-compat';
import { Game } from './core/Game';
import { mapData } from './world/mapData';

async function main(): Promise<void> {
  await RAPIER.init();
  const container = document.querySelector<HTMLElement>('#app')!;
  const game = new Game(container, mapData);
  game.start();
}

void main();
