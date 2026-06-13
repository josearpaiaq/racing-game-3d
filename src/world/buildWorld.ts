import RAPIER from '@dimforge/rapier3d-compat';
import * as THREE from 'three';
import { BoxDef, MapData, RampDef, TreeDef } from './mapData';

/**
 * Builds the static scenery (visuals + fixed colliders) from map data.
 * Checkpoint visuals belong to gameplay, not here.
 */
export function buildWorld(scene: THREE.Scene, physics: RAPIER.World, data: MapData): void {
  buildGround(scene, physics, data);
  for (const ramp of data.ramps) buildRamp(scene, physics, ramp);
  for (const box of data.boxes) buildBox(scene, physics, box);
  for (const tree of data.trees) buildTree(scene, physics, tree);
}

function buildGround(scene: THREE.Scene, physics: RAPIER.World, data: MapData): void {
  const size = data.groundSize;
  const ground = new THREE.Mesh(
    new THREE.BoxGeometry(size, 1, size),
    new THREE.MeshStandardMaterial({ color: data.groundColor }),
  );
  ground.position.y = -0.5;
  ground.receiveShadow = true;
  scene.add(ground);

  const body = physics.createRigidBody(RAPIER.RigidBodyDesc.fixed().setTranslation(0, -0.5, 0));
  physics.createCollider(RAPIER.ColliderDesc.cuboid(size / 2, 0.5, size / 2).setFriction(1), body);
}

function buildRamp(scene: THREE.Scene, physics: RAPIER.World, ramp: RampDef): void {
  const thickness = 0.6;
  const incline = Math.asin(ramp.height / ramp.length);
  const heading = THREE.MathUtils.degToRad(ramp.headingDeg);

  const rotation = new THREE.Quaternion()
    .setFromAxisAngle(new THREE.Vector3(0, 1, 0), heading)
    .multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), -incline));
  const position = new THREE.Vector3(ramp.position[0], ramp.height / 2, ramp.position[2]);

  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(ramp.width, thickness, ramp.length),
    new THREE.MeshStandardMaterial({ color: ramp.color, flatShading: true }),
  );
  mesh.position.copy(position);
  mesh.quaternion.copy(rotation);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  scene.add(mesh);

  const body = physics.createRigidBody(
    RAPIER.RigidBodyDesc.fixed().setTranslation(position.x, position.y, position.z).setRotation(rotation),
  );
  physics.createCollider(
    RAPIER.ColliderDesc.cuboid(ramp.width / 2, thickness / 2, ramp.length / 2).setFriction(1),
    body,
  );
}

function buildBox(scene: THREE.Scene, physics: RAPIER.World, box: BoxDef): void {
  const [w, h, d] = box.size;
  const heading = THREE.MathUtils.degToRad(box.headingDeg);
  const rotation = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), heading);
  const position = new THREE.Vector3(box.position[0], box.position[1] + h / 2, box.position[2]);

  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(w, h, d),
    new THREE.MeshStandardMaterial({ color: box.color, flatShading: true }),
  );
  mesh.position.copy(position);
  mesh.quaternion.copy(rotation);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  scene.add(mesh);

  const body = physics.createRigidBody(
    RAPIER.RigidBodyDesc.fixed().setTranslation(position.x, position.y, position.z).setRotation(rotation),
  );
  physics.createCollider(RAPIER.ColliderDesc.cuboid(w / 2, h / 2, d / 2), body);
}

function buildTree(scene: THREE.Scene, physics: RAPIER.World, tree: TreeDef): void {
  const [x, , z] = tree.position;
  const s = tree.scale;
  const trunkHeight = 2.2 * s;
  const trunkRadius = 0.35 * s;

  const group = new THREE.Group();
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(trunkRadius, trunkRadius * 1.2, trunkHeight, 7),
    new THREE.MeshStandardMaterial({ color: 0x8a5a44, flatShading: true }),
  );
  trunk.position.y = trunkHeight / 2;
  trunk.castShadow = true;
  group.add(trunk);

  const crown = new THREE.Mesh(
    new THREE.ConeGeometry(1.6 * s, 3.2 * s, 7),
    new THREE.MeshStandardMaterial({ color: 0x2a9d4f, flatShading: true }),
  );
  crown.position.y = trunkHeight + 1.4 * s;
  crown.castShadow = true;
  group.add(crown);

  group.position.set(x, 0, z);
  scene.add(group);

  const body = physics.createRigidBody(
    RAPIER.RigidBodyDesc.fixed().setTranslation(x, trunkHeight / 2, z),
  );
  physics.createCollider(RAPIER.ColliderDesc.cylinder(trunkHeight / 2, trunkRadius), body);
}
