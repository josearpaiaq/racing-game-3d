import * as THREE from 'three';
import { RouteDef } from '../world/mapData';
import { Hud } from '../ui/Hud';
import { RouteTracker } from './RouteTracker';
import { Stopwatch } from './Stopwatch';
import { formatTime, KeyValueStore, loadBestTime, recordTime } from './bestTimes';

interface CheckpointVisual {
  ring: THREE.Mesh;
  material: THREE.MeshStandardMaterial;
}

interface RouteState {
  def: RouteDef;
  tracker: RouteTracker;
  visuals: CheckpointVisual[];
  inside: boolean[];
}

const INACTIVE_OPACITY = 0.35;

/**
 * Connects the pure route/timing logic with the scene: builds checkpoint
 * rings, detects the vehicle entering them and drives the HUD.
 */
export class CheckpointSystem {
  private routes: RouteState[] = [];
  private activeRoute: RouteState | null = null;
  private stopwatch = new Stopwatch();

  constructor(
    scene: THREE.Scene,
    routeDefs: RouteDef[],
    private store: KeyValueStore,
    private hud: Hud,
  ) {
    for (const def of routeDefs) {
      const visuals = def.checkpoints.map((cp, index) =>
        this.buildCheckpointVisual(scene, def, cp.position, cp.radius, index === 0),
      );
      this.routes.push({
        def,
        tracker: new RouteTracker(def.checkpoints.length),
        visuals,
        inside: def.checkpoints.map(() => false),
      });
    }
    this.refreshHighlights();
    this.publishBestTimes();
  }

  private buildCheckpointVisual(
    scene: THREE.Scene,
    route: RouteDef,
    position: [number, number, number],
    radius: number,
    isStart: boolean,
  ): CheckpointVisual {
    const material = new THREE.MeshStandardMaterial({
      color: route.color,
      emissive: route.color,
      emissiveIntensity: isStart ? 0.8 : 0.2,
      transparent: true,
      opacity: INACTIVE_OPACITY,
    });
    const ring = new THREE.Mesh(new THREE.TorusGeometry(radius * 0.8, 0.35, 8, 24), material);
    ring.position.set(...position);
    scene.add(ring);
    return { ring, material };
  }

  /** Call once per fixed step with the vehicle position and simulated time. */
  update(vehiclePosition: THREE.Vector3, nowMs: number): void {
    for (const route of this.routes) {
      for (let i = 0; i < route.def.checkpoints.length; i++) {
        const cp = route.def.checkpoints[i];
        const distSq = vehiclePosition.distanceToSquared(
          new THREE.Vector3(cp.position[0], cp.position[1], cp.position[2]),
        );
        const isInside = distSq <= cp.radius * cp.radius;
        const entered = isInside && !route.inside[i];
        route.inside[i] = isInside;
        if (entered) this.handleCrossing(route, i, nowMs);
      }
    }
    // Slow spin so the rings read as interactive.
    for (const route of this.routes) {
      for (const visual of route.visuals) visual.ring.rotation.y += 0.005;
    }
  }

  private handleCrossing(route: RouteState, index: number, nowMs: number): void {
    // Only one run at a time: starts on other routes are ignored mid-run.
    if (this.activeRoute && route !== this.activeRoute) return;

    const result = route.tracker.cross(index);
    switch (result.kind) {
      case 'started':
      case 'restarted':
        this.activeRoute = route;
        this.stopwatch.start(nowMs);
        this.hud.showRun(route.def.name);
        this.hud.flashMessage(
          result.kind === 'started' ? `«${route.def.name}» iniciada` : 'Ruta reiniciada',
        );
        break;
      case 'progress':
        this.hud.flashMessage(`Checkpoint ${result.crossed}/${result.total}`, 1200);
        break;
      case 'finished': {
        const time = this.stopwatch.stop(nowMs);
        const { improved } = recordTime(this.store, route.def.id, time);
        this.activeRoute = null;
        this.hud.clearRun();
        this.hud.flashMessage(
          improved
            ? `¡Nuevo mejor tiempo! ${formatTime(time)}`
            : `Ruta completada: ${formatTime(time)}`,
          3500,
        );
        this.publishBestTimes();
        break;
      }
      case 'ignored':
        break;
    }
    this.refreshHighlights();
  }

  /** Elapsed time of the run in progress, for the HUD. */
  elapsed(nowMs: number): number | null {
    return this.activeRoute ? this.stopwatch.elapsed(nowMs) : null;
  }

  private refreshHighlights(): void {
    for (const route of this.routes) {
      const isActiveRoute = route === this.activeRoute;
      for (let i = 0; i < route.visuals.length; i++) {
        const { material } = route.visuals[i];
        const isNext = isActiveRoute && i === route.tracker.nextIndex;
        const isIdleStart = !this.activeRoute && i === 0;
        material.opacity = isNext || isIdleStart ? 0.95 : INACTIVE_OPACITY;
        material.emissiveIntensity = isNext ? 1.2 : isIdleStart ? 0.8 : 0.15;
      }
    }
  }

  private publishBestTimes(): void {
    this.hud.setBestTimes(
      this.routes.map((route) => ({
        name: route.def.name,
        timeMs: loadBestTime(this.store, route.def.id),
      })),
    );
  }
}
