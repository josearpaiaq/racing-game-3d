import RAPIER from '@dimforge/rapier3d-compat';
import * as THREE from 'three';
import { CheckpointSystem } from '../gameplay/CheckpointSystem';
import { KeyboardInput } from '../input/KeyboardInput';
import { Hud } from '../ui/Hud';
import { Vehicle } from '../vehicle/Vehicle';
import { VehicleVisual } from '../vehicle/VehicleVisual';
import { buildWorld } from '../world/buildWorld';
import { MapData } from '../world/mapData';
import { ChaseCamera } from './ChaseCamera';
import { GameLoop } from './GameLoop';

const FIXED_DT = 1 / 60;
const FALL_RESET_Y = -15;

/** Wires scene, physics, vehicle, gameplay and HUD together. */
export class Game {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera: THREE.PerspectiveCamera;
  private physics: RAPIER.World;
  private vehicle: Vehicle;
  private vehicleVisual: VehicleVisual;
  private input = new KeyboardInput();
  private chaseCamera: ChaseCamera;
  private checkpoints: CheckpointSystem;
  private hud = new Hud();
  private loop: GameLoop;
  /** Accumulated simulated time, used as the gameplay clock (ms). */
  private simTimeMs = 0;

  constructor(container: HTMLElement, map: MapData) {
    this.renderer = new THREE.WebGLRenderer({ antialias: true });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    container.appendChild(this.renderer.domElement);

    this.camera = new THREE.PerspectiveCamera(
      70,
      window.innerWidth / window.innerHeight,
      0.1,
      600,
    );
    this.chaseCamera = new ChaseCamera(this.camera);

    this.scene.background = new THREE.Color(0x87ceeb);
    this.scene.fog = new THREE.Fog(0x87ceeb, 120, 420);
    this.setupLights();

    this.physics = new RAPIER.World({ x: 0, y: -14, z: 0 });
    buildWorld(this.scene, this.physics, map);

    this.vehicle = new Vehicle(this.physics, map.spawn);
    this.vehicleVisual = new VehicleVisual(this.scene);
    this.checkpoints = new CheckpointSystem(this.scene, map.routes, localStorage, this.hud);

    this.input.attach(window);
    window.addEventListener('resize', () => this.onResize());

    this.loop = new GameLoop(
      FIXED_DT,
      (dt) => this.fixedUpdate(dt),
      (alpha, frameDt) => this.render(alpha, frameDt),
    );
  }

  start(): void {
    this.loop.start();
  }

  private setupLights(): void {
    this.scene.add(new THREE.HemisphereLight(0xbfdfff, 0x6fbf63, 0.9));
    const sun = new THREE.DirectionalLight(0xfff4d6, 1.6);
    sun.position.set(60, 100, 40);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.camera.left = -80;
    sun.shadow.camera.right = 80;
    sun.shadow.camera.top = 80;
    sun.shadow.camera.bottom = -80;
    sun.shadow.camera.far = 250;
    this.scene.add(sun);
  }

  private fixedUpdate(dt: number): void {
    this.simTimeMs += dt * 1000;

    const commands = this.input.read();
    if (this.vehicle.position.y < FALL_RESET_Y) this.vehicle.respawn();
    this.vehicle.update(commands, dt);
    this.physics.timestep = dt;
    this.physics.step();
    this.vehicle.afterStep();

    this.checkpoints.update(this.vehicle.position, this.simTimeMs);
  }

  private render(alpha: number, frameDt: number): void {
    this.vehicleVisual.update(this.vehicle, alpha);
    this.chaseCamera.update(
      this.vehicleVisual.root.position,
      this.vehicleVisual.root.quaternion,
      frameDt,
    );

    this.hud.setSpeed(this.vehicle.speedKmh());
    const elapsed = this.checkpoints.elapsed(this.simTimeMs);
    if (elapsed !== null) this.hud.setRunTime(elapsed);

    this.renderer.render(this.scene, this.camera);
  }

  private onResize(): void {
    this.camera.aspect = window.innerWidth / window.innerHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(window.innerWidth, window.innerHeight);
  }
}
