import * as THREE from 'three';
import { CHASSIS_HALF, Vehicle, WHEEL_CONNECTIONS, WHEEL_RADIUS } from './Vehicle';

/**
 * Low-poly car built from primitive geometries only (no external assets).
 * Follows the physics body with interpolation between fixed steps.
 */
export class VehicleVisual {
  readonly root = new THREE.Group();
  private wheelPivots: THREE.Group[] = [];
  private wheelMeshes: THREE.Mesh[] = [];

  constructor(scene: THREE.Scene) {
    const bodyMaterial = new THREE.MeshStandardMaterial({ color: 0xe63946, flatShading: true });
    const darkMaterial = new THREE.MeshStandardMaterial({ color: 0x2b2d42, flatShading: true });
    const glassMaterial = new THREE.MeshStandardMaterial({ color: 0xa8dadc, flatShading: true });

    const body = new THREE.Mesh(
      new THREE.BoxGeometry(CHASSIS_HALF.x * 2, CHASSIS_HALF.y * 2, CHASSIS_HALF.z * 2),
      bodyMaterial,
    );
    body.castShadow = true;
    this.root.add(body);

    const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.55, 1.6), glassMaterial);
    cabin.position.set(0, CHASSIS_HALF.y + 0.27, -0.25);
    cabin.castShadow = true;
    this.root.add(cabin);

    const bumper = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.25, 0.3), darkMaterial);
    bumper.position.set(0, -0.15, CHASSIS_HALF.z + 0.05);
    this.root.add(bumper);

    const headlightMaterial = new THREE.MeshStandardMaterial({
      color: 0xfff3b0,
      emissive: 0xfff3b0,
      emissiveIntensity: 0.6,
    });
    for (const side of [-1, 1]) {
      const light = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.15, 0.1), headlightMaterial);
      light.position.set(side * 0.55, 0.05, CHASSIS_HALF.z + 0.01);
      this.root.add(light);
    }

    const wheelGeometry = new THREE.CylinderGeometry(WHEEL_RADIUS, WHEEL_RADIUS, 0.3, 12);
    wheelGeometry.rotateZ(Math.PI / 2);
    for (const connection of WHEEL_CONNECTIONS) {
      const pivot = new THREE.Group();
      pivot.position.copy(connection);
      const wheel = new THREE.Mesh(wheelGeometry, darkMaterial);
      wheel.castShadow = true;
      pivot.add(wheel);
      this.root.add(pivot);
      this.wheelPivots.push(pivot);
      this.wheelMeshes.push(wheel);
    }

    scene.add(this.root);
  }

  update(vehicle: Vehicle, alpha: number): void {
    this.root.position.lerpVectors(vehicle.prevPosition, vehicle.position, alpha);
    this.root.quaternion.slerpQuaternions(vehicle.prevRotation, vehicle.rotation, alpha);

    for (let i = 0; i < this.wheelPivots.length; i++) {
      const pivot = this.wheelPivots[i];
      const connection = WHEEL_CONNECTIONS[i];
      const suspension = vehicle.wheelSuspensionLength(i);
      pivot.position.set(connection.x, connection.y - suspension, connection.z);
      pivot.rotation.y = vehicle.wheelSteering(i);
      this.wheelMeshes[i].rotation.x = vehicle.wheelRotation(i);
    }
  }
}
