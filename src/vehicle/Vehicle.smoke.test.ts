import RAPIER from '@dimforge/rapier3d-compat';
import { beforeAll, describe, expect, it } from 'vitest';
import { neutralCommands } from '../input/commands';
import { Vehicle } from './Vehicle';

/**
 * Physics smoke test: runs the real Rapier vehicle headless to catch API
 * misuse or a car that cannot drive. Game feel is still validated by playing.
 */
beforeAll(async () => {
  await RAPIER.init();
});

function makeWorldWithGround(): RAPIER.World {
  const world = new RAPIER.World({ x: 0, y: -14, z: 0 });
  const ground = world.createRigidBody(RAPIER.RigidBodyDesc.fixed().setTranslation(0, -0.5, 0));
  world.createCollider(RAPIER.ColliderDesc.cuboid(200, 0.5, 200).setFriction(1), ground);
  return world;
}

function simulate(world: RAPIER.World, vehicle: Vehicle, steps: number, throttle: number, steering = 0): void {
  const dt = 1 / 60;
  world.timestep = dt;
  for (let i = 0; i < steps; i++) {
    vehicle.update({ ...neutralCommands(), throttle, steering }, dt);
    world.step();
    vehicle.afterStep();
  }
}

describe('Vehicle physics (smoke)', () => {
  it('settles on its suspension without sinking or launching', () => {
    const world = makeWorldWithGround();
    const vehicle = new Vehicle(world, { position: [0, 1.5, 0], headingDeg: 0 });
    simulate(world, vehicle, 120, 0);
    expect(vehicle.position.y).toBeGreaterThan(0.2);
    expect(vehicle.position.y).toBeLessThan(2);
    expect(Math.abs(vehicle.forwardSpeed())).toBeLessThan(0.5);
  });

  it('accelerates forward under throttle', () => {
    const world = makeWorldWithGround();
    const vehicle = new Vehicle(world, { position: [0, 1.5, 0], headingDeg: 0 });
    simulate(world, vehicle, 60, 0); // settle
    simulate(world, vehicle, 180, 1);
    expect(vehicle.forwardSpeed()).toBeGreaterThan(5);
    expect(vehicle.position.z).toBeGreaterThan(10);
  });

  it('brakes and reverses with negative throttle', () => {
    const world = makeWorldWithGround();
    const vehicle = new Vehicle(world, { position: [0, 1.5, 0], headingDeg: 0 });
    simulate(world, vehicle, 60, 0);
    simulate(world, vehicle, 180, 1);
    simulate(world, vehicle, 240, -1);
    expect(vehicle.forwardSpeed()).toBeLessThan(-1);
  });

  it('turns while driving', () => {
    const world = makeWorldWithGround();
    const vehicle = new Vehicle(world, { position: [0, 1.5, 0], headingDeg: 0 });
    simulate(world, vehicle, 60, 0);
    // Steering makes the car drive a circle, so track the widest lateral
    // displacement instead of the final position.
    let maxLateral = 0;
    for (let i = 0; i < 240; i++) {
      simulate(world, vehicle, 1, 1, 1);
      maxLateral = Math.max(maxLateral, Math.abs(vehicle.position.x));
    }
    expect(maxLateral).toBeGreaterThan(3);
  });

  it('resets upright after being flipped', () => {
    const world = makeWorldWithGround();
    const vehicle = new Vehicle(world, { position: [0, 1.5, 0], headingDeg: 0 });
    vehicle.chassis.setRotation({ x: 1, y: 0, z: 0, w: 0 }, true); // upside down
    simulate(world, vehicle, 60, 0);
    vehicle.resetUpright();
    simulate(world, vehicle, 120, 0);
    const up = vehicle.position.clone().set(0, 1, 0).applyQuaternion(vehicle.rotation);
    expect(up.y).toBeGreaterThan(0.9);
  });
});
