/**
 * 机位骨架：入座视角 + 聚焦镜头 + 平滑过渡。
 * 查看芯片 / 夹持对准期间镜头不丢失焦点（focus 目标保持，仅相位切换）。
 */
import * as THREE from 'three';
import type { SeatPose } from './anchors';

const SMOOTH = 6.5;

export class CameraRig {
  readonly camera: THREE.PerspectiveCamera;
  private seat: SeatPose;
  private goalPos = new THREE.Vector3();
  private goalTarget = new THREE.Vector3();
  private goalFov = 45;
  private baseFov = 45;

  // 手动环视（绕注视点的偏航/俯仰）
  private yaw = 0;
  private pitch = 0;
  private orbitRadius = 2.3;
  private manualLook = false;

  constructor(aspect: number, seat: SeatPose) {
    this.seat = seat;
    this.camera = new THREE.PerspectiveCamera(45, aspect, 0.05, 60);
    this.camera.position.fromArray(seat.pos);
    this.goalPos.fromArray(seat.pos);
    this.goalTarget.fromArray(seat.target);
    this.camera.lookAt(this.goalTarget);
    this.baseFov = 45;
    this.goalFov = 45;
  }

  /** 更新入座机位（anchors 加载后调用）。 */
  setSeat(seat: SeatPose): void {
    this.seat = seat;
  }

  /** 回到入座视角。 */
  returnSeat(): void {
    this.goalPos.fromArray(this.seat.pos);
    this.goalTarget.fromArray(this.seat.target);
    this.goalFov = this.baseFov;
    this.yaw = 0;
    this.pitch = 0;
    this.manualLook = false;
  }

  /**
   * 聚焦到某目标（点击仪器 / 工位 / 芯片时镜头靠近）。
   * @param target 世界坐标目标点
   * @param distance 相机到目标距离
   * @param fov 聚焦焦距
   */
  focus(target: THREE.Vector3, distance: number, fov = 38): void {
    const dir = this.camera.position.clone().sub(this.goalTarget).normalize();
    this.goalTarget.copy(target);
    this.goalPos.copy(target).addScaledVector(dir, distance);
    this.goalFov = fov;
    this.manualLook = false;
  }

  /** 环视拖拽（pointer 拖动）。 */
  orbit(deltaX: number, deltaY: number): void {
    this.manualLook = true;
    this.yaw -= deltaX * 0.0032;
    this.pitch = THREE.MathUtils.clamp(this.pitch - deltaY * 0.0032, -0.6, 0.6);
  }

  update(dt: number): void {
    const k = 1 - Math.exp(-SMOOTH * dt);
    this.camera.position.lerp(this.goalPos, k);
    const target = this.goalTarget.clone();

    if (this.manualLook) {
      const offset = new THREE.Vector3(
        Math.sin(this.yaw) * Math.cos(this.pitch),
        Math.sin(this.pitch),
        Math.cos(this.yaw) * Math.cos(this.pitch),
      ).multiplyScalar(this.orbitRadius);
      target.copy(this.goalTarget).add(offset);
    }
    this.camera.lookAt(target);
    this.camera.fov = THREE.MathUtils.lerp(this.camera.fov, this.goalFov, k);
    this.camera.updateProjectionMatrix();
  }

  resize(aspect: number): void {
    this.camera.aspect = aspect;
    this.camera.updateProjectionMatrix();
  }
}
