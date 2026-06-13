import * as THREE from 'three';

const BACK_DISTANCE = 8.5;
const HEIGHT = 3.4;
const POSITION_DAMPING = 5;

/**
 * Third-person camera that follows the car's yaw only (ignoring roll and
 * pitch) with exponential smoothing.
 */
export class ChaseCamera {
  private initialized = false;
  private forward = new THREE.Vector3(0, 0, 1);

  constructor(private camera: THREE.PerspectiveCamera) {}

  update(targetPosition: THREE.Vector3, targetRotation: THREE.Quaternion, dt: number): void {
    const flatForward = new THREE.Vector3(0, 0, 1).applyQuaternion(targetRotation);
    flatForward.y = 0;
    if (flatForward.lengthSq() > 1e-6) {
      flatForward.normalize();
      // Smooth the heading too, so quick spins don't whip the camera.
      this.forward.lerp(flatForward, this.initialized ? 1 - Math.exp(-4 * dt) : 1).normalize();
    }

    const desired = targetPosition
      .clone()
      .addScaledVector(this.forward, -BACK_DISTANCE)
      .add(new THREE.Vector3(0, HEIGHT, 0));

    if (!this.initialized) {
      this.camera.position.copy(desired);
      this.initialized = true;
    } else {
      this.camera.position.lerp(desired, 1 - Math.exp(-POSITION_DAMPING * dt));
    }

    const lookTarget = targetPosition.clone().add(new THREE.Vector3(0, 1.2, 0)).addScaledVector(this.forward, 3);
    this.camera.lookAt(lookTarget);
  }
}
