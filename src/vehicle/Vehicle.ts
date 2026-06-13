import RAPIER from '@dimforge/rapier3d-compat';
import * as THREE from 'three';
import { VehicleCommands } from '../input/commands';
import { SpawnDef } from '../world/mapData';

export const CHASSIS_HALF = { x: 0.9, y: 0.35, z: 1.8 };
export const WHEEL_RADIUS = 0.38;
export const SUSPENSION_REST = 0.45;

const CHASSIS_MASS = 360;
const ENGINE_FORCE = 2600;
const REVERSE_FORCE = 1400;
const BRAKE_FORCE = 18;
const HANDBRAKE_FORCE = 35;
const MAX_SPEED = 42; // m/s, forward force fades out near this
const MAX_STEER = 0.55; // rad
const STEER_SPEED = 3.5; // rad/s toward target angle

/** Wheel attachment points in chassis-local space (FL, FR, RL, RR). */
export const WHEEL_CONNECTIONS: THREE.Vector3[] = [
  new THREE.Vector3(0.82, -0.15, 1.25),
  new THREE.Vector3(-0.82, -0.15, 1.25),
  new THREE.Vector3(0.82, -0.15, -1.25),
  new THREE.Vector3(-0.82, -0.15, -1.25),
];
const FRONT_WHEELS = [0, 1];
const REAR_WHEELS = [2, 3];

/**
 * Physics side of the car: a rigid chassis plus four raycast wheels.
 * Driven exclusively through {@link VehicleCommands} — see the design doc's
 * multiplayer note. Keeps the previous transform around so the renderer can
 * interpolate between fixed steps.
 */
export class Vehicle {
  readonly chassis: RAPIER.RigidBody;
  private controller: RAPIER.DynamicRayCastVehicleController;
  private currentSteer = 0;

  readonly prevPosition = new THREE.Vector3();
  readonly prevRotation = new THREE.Quaternion();
  readonly position = new THREE.Vector3();
  readonly rotation = new THREE.Quaternion();

  constructor(
    world: RAPIER.World,
    private spawn: SpawnDef,
  ) {
    const heading = THREE.MathUtils.degToRad(spawn.headingDeg);
    const rotation = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), heading);

    const bodyDesc = RAPIER.RigidBodyDesc.dynamic()
      .setTranslation(...spawn.position)
      .setRotation(rotation)
      .setLinearDamping(0.1)
      .setAngularDamping(1.2);
    this.chassis = world.createRigidBody(bodyDesc);

    const colliderDesc = RAPIER.ColliderDesc.cuboid(CHASSIS_HALF.x, CHASSIS_HALF.y, CHASSIS_HALF.z)
      .setMass(CHASSIS_MASS)
      .setFriction(0.5);
    world.createCollider(colliderDesc, this.chassis);

    this.controller = world.createVehicleController(this.chassis);
    const suspensionDir = { x: 0, y: -1, z: 0 };
    const axle = { x: -1, y: 0, z: 0 };
    for (const connection of WHEEL_CONNECTIONS) {
      const i = this.controller.numWheels();
      this.controller.addWheel(connection, suspensionDir, axle, SUSPENSION_REST, WHEEL_RADIUS);
      this.controller.setWheelSuspensionStiffness(i, 28);
      this.controller.setWheelSuspensionCompression(i, 2.2);
      this.controller.setWheelSuspensionRelaxation(i, 3.2);
      this.controller.setWheelMaxSuspensionTravel(i, 0.35);
      this.controller.setWheelMaxSuspensionForce(i, 18000);
      this.controller.setWheelFrictionSlip(i, 11);
      this.controller.setWheelSideFrictionStiffness(i, 0.9);
    }

    this.snapTransforms();
  }

  update(commands: VehicleCommands, dt: number): void {
    if (commands.reset) this.resetUpright();

    const speed = this.forwardSpeed();

    // Speed-sensitive steering, smoothed toward the requested angle.
    const maxSteer = MAX_STEER / (1 + Math.abs(speed) * 0.04);
    const targetSteer = commands.steering * maxSteer;
    const steerDelta = THREE.MathUtils.clamp(targetSteer - this.currentSteer, -STEER_SPEED * dt, STEER_SPEED * dt);
    this.currentSteer += steerDelta;
    for (const i of FRONT_WHEELS) this.controller.setWheelSteering(i, this.currentSteer);

    // Throttle against current motion brakes first, then accelerates.
    let engineForce = 0;
    let brake = 0;
    if (commands.throttle > 0) {
      if (speed < -0.5) brake = BRAKE_FORCE;
      else engineForce = commands.throttle * ENGINE_FORCE * this.forceFalloff(speed);
    } else if (commands.throttle < 0) {
      if (speed > 0.5) brake = BRAKE_FORCE;
      else engineForce = commands.throttle * REVERSE_FORCE;
    }

    for (const i of REAR_WHEELS) {
      this.controller.setWheelEngineForce(i, engineForce / REAR_WHEELS.length);
      this.controller.setWheelBrake(i, commands.handbrake ? HANDBRAKE_FORCE : brake);
    }
    for (const i of FRONT_WHEELS) this.controller.setWheelBrake(i, brake);

    this.controller.updateVehicle(dt);
  }

  private forceFalloff(speed: number): number {
    return THREE.MathUtils.clamp(1 - speed / MAX_SPEED, 0, 1);
  }

  /** Call after each physics step to refresh the interpolation transforms. */
  afterStep(): void {
    this.prevPosition.copy(this.position);
    this.prevRotation.copy(this.rotation);
    const t = this.chassis.translation();
    const r = this.chassis.rotation();
    this.position.set(t.x, t.y, t.z);
    this.rotation.set(r.x, r.y, r.z, r.w);
  }

  private snapTransforms(): void {
    const t = this.chassis.translation();
    const r = this.chassis.rotation();
    this.position.set(t.x, t.y, t.z);
    this.rotation.set(r.x, r.y, r.z, r.w);
    this.prevPosition.copy(this.position);
    this.prevRotation.copy(this.rotation);
  }

  /** Puts the car upright in place, keeping its heading. */
  resetUpright(): void {
    const t = this.chassis.translation();
    const forward = this.forwardDir();
    const yaw = Math.atan2(forward.x, forward.z);
    const rotation = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), yaw);
    this.chassis.setTranslation({ x: t.x, y: t.y + 2, z: t.z }, true);
    this.chassis.setRotation(rotation, true);
    this.chassis.setLinvel({ x: 0, y: 0, z: 0 }, true);
    this.chassis.setAngvel({ x: 0, y: 0, z: 0 }, true);
    this.snapTransforms();
  }

  /** Sends the car back to the map spawn point. */
  respawn(): void {
    const heading = THREE.MathUtils.degToRad(this.spawn.headingDeg);
    const rotation = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), heading);
    this.chassis.setTranslation(
      { x: this.spawn.position[0], y: this.spawn.position[1], z: this.spawn.position[2] },
      true,
    );
    this.chassis.setRotation(rotation, true);
    this.chassis.setLinvel({ x: 0, y: 0, z: 0 }, true);
    this.chassis.setAngvel({ x: 0, y: 0, z: 0 }, true);
    this.snapTransforms();
  }

  forwardDir(): THREE.Vector3 {
    const r = this.chassis.rotation();
    return new THREE.Vector3(0, 0, 1).applyQuaternion(new THREE.Quaternion(r.x, r.y, r.z, r.w));
  }

  /** Signed speed along the chassis forward axis, m/s. */
  forwardSpeed(): number {
    const v = this.chassis.linvel();
    return this.forwardDir().dot(new THREE.Vector3(v.x, v.y, v.z));
  }

  speedKmh(): number {
    const v = this.chassis.linvel();
    return Math.hypot(v.x, v.y, v.z) * 3.6;
  }

  wheelSteering(i: number): number {
    return this.controller.wheelSteering(i) ?? 0;
  }

  wheelSuspensionLength(i: number): number {
    return this.controller.wheelSuspensionLength(i) ?? SUSPENSION_REST;
  }

  wheelRotation(i: number): number {
    return this.controller.wheelRotation(i) ?? 0;
  }
}
