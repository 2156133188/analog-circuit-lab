/**
 * 机位骨架：入座视角 + 聚焦镜头 + 平滑过渡 + 自由环视/平移/缩放/漫游。
 * 查看芯片 / 夹持对准期间镜头不丢失焦点（focus 目标保持，仅相位切换）。
 */
import * as THREE from 'three';
import type { SeatPose } from './anchors';

const SMOOTH = 9;
const UP = new THREE.Vector3(0, 1, 0);

export interface CameraPoseSnapshot {
  pos: [number, number, number];
  target: [number, number, number];
  fov: number;
}

export class CameraRig {
  readonly camera: THREE.PerspectiveCamera;
  private seat: SeatPose;
  private goalPos = new THREE.Vector3();
  private goalTarget = new THREE.Vector3();
  private lookTarget = new THREE.Vector3();
  private goalFov = 45;
  private baseFov = 45;
  private overviewRef = new THREE.Vector3(6.2, 0.79, -4.5);
  private overviewPos = new THREE.Vector3(6.85, 1.65, -6.3);
  private overviewTarget = new THREE.Vector3(6.22, 0.87, -4.52);
  private tmpOffset = new THREE.Vector3();
  private tmpForward = new THREE.Vector3();
  private tmpRight = new THREE.Vector3();
  private tmpMove = new THREE.Vector3();

  constructor(aspect: number, seat: SeatPose) {
    this.seat = seat;
    this.camera = new THREE.PerspectiveCamera(45, aspect, 0.05, 80);
    this.camera.position.fromArray(seat.pos);
    this.goalPos.fromArray(seat.pos);
    this.goalTarget.fromArray(seat.target);
    this.lookTarget.fromArray(seat.target);
    this.camera.lookAt(this.goalTarget);
    this.baseFov = 45;
    this.goalFov = 45;
  }

  /** 更新入座机位（anchors 加载后调用）。 */
  setSeat(seat: SeatPose): void {
    this.seat = seat;
  }

  /**
   * 初始机位：从学生侧斜前上方看完整工位（台面 + 后排仪器 + 讲义）。
   * @param ref 工位参考点（trainer.slot 锚点，已换算到 three 坐标系）
   */
  setOverview(ref: THREE.Vector3): void {
    this.overviewRef.copy(ref);
    // 工位中心略偏上，相机在斜前上方（学生侧 -Z、偏右 +X），俯角约 27°，距离约 2.2m
    this.overviewTarget.set(ref.x + 0.02, ref.y + 0.1, ref.z);
    this.overviewPos.set(ref.x + 0.58, ref.y + 1.0, ref.z - 1.85);
    this.goalTarget.copy(this.overviewTarget);
    this.goalPos.copy(this.overviewPos);
    this.goalFov = this.baseFov;
    // 加载完成立即 snap 到首帧位，不等平滑 lerp。
    this.snap();
  }

  /** 立即把相机摆到目标位（位置 / 注视点 / FOV / 投影矩阵一次就位）。 */
  snap(): void {
    this.camera.position.copy(this.goalPos);
    this.lookTarget.copy(this.goalTarget);
    this.camera.lookAt(this.lookTarget);
    this.camera.fov = this.goalFov;
    this.camera.updateProjectionMatrix();
    this.camera.updateMatrixWorld(true);
  }

  /** 回到入座视角。 */
  returnSeat(): void {
    this.goalPos.fromArray(this.seat.pos);
    this.goalTarget.fromArray(this.seat.target);
    this.goalFov = this.baseFov;
  }

  /** 回到初始工位视角（R 键 / 双击复位）。 */
  resetView(): void {
    this.goalTarget.copy(this.overviewTarget);
    this.goalPos.copy(this.overviewPos);
    this.goalFov = this.baseFov;
  }

  /**
   * 聚焦到某目标（点击仪器 / 工位 / 芯片时镜头靠近）。
   * @param target 世界坐标目标点
   * @param distance 相机到目标距离
   * @param fov 聚焦焦距
   */
  focus(target: THREE.Vector3, distance: number, fov = 38): void {
    const dir = this.tmpOffset.copy(this.camera.position).sub(this.lookTarget);
    if (dir.lengthSq() < 1e-6) dir.set(0.35, 0.55, -1);
    dir.normalize();
    this.goalTarget.copy(target);
    this.goalPos.copy(target).addScaledVector(dir, distance);
    this.goalFov = fov;
  }

  /** 自由环视：鼠标左键拖拽（绕当前注视点旋转，带俯仰限位）。 */
  orbit(deltaX: number, deltaY: number): void {
    this.tmpOffset.copy(this.goalPos).sub(this.goalTarget);
    const radius = Math.max(0.3, this.tmpOffset.length());
    const theta = Math.atan2(this.tmpOffset.x, this.tmpOffset.z) - deltaX * 0.006;
    const phi = THREE.MathUtils.clamp(
      Math.asin(THREE.MathUtils.clamp(this.tmpOffset.y / radius, -1, 1)) - deltaY * 0.0045,
      0.03,
      1.42,
    );
    const cosPhi = Math.cos(phi);
    this.goalPos.set(
      this.goalTarget.x + radius * Math.sin(theta) * cosPhi,
      this.goalTarget.y + radius * Math.sin(phi),
      this.goalTarget.z + radius * Math.cos(theta) * cosPhi,
    );
    this.clampGoal();
  }

  /** 自由平移：右键拖拽 / Shift+左键拖拽（沿相机屏幕平面平移注视点与相机）。 */
  pan(deltaX: number, deltaY: number): void {
    this.camera.updateMatrixWorld(true);
    this.tmpRight.setFromMatrixColumn(this.camera.matrixWorld, 0).normalize();
    const up = new THREE.Vector3().setFromMatrixColumn(this.camera.matrixWorld, 1).normalize();
    const distance = this.goalPos.distanceTo(this.goalTarget);
    const scale = Math.max(0.25, distance) * 0.0014;
    this.tmpMove.copy(this.tmpRight).multiplyScalar(-deltaX * scale);
    this.tmpMove.addScaledVector(up, deltaY * scale);
    this.goalTarget.add(this.tmpMove);
    this.goalPos.add(this.tmpMove);
    this.clampGoal();
  }

  /** 滚轮缩放：沿当前视线推拉相机（指数缩放，保持方向）。 */
  zoom(deltaY: number): void {
    this.tmpOffset.copy(this.goalPos).sub(this.goalTarget);
    const radius = THREE.MathUtils.clamp(
      this.tmpOffset.length() * Math.exp(deltaY * 0.0011),
      0.32,
      4.8,
    );
    this.tmpOffset.normalize().multiplyScalar(radius);
    this.goalPos.copy(this.goalTarget).add(this.tmpOffset);
    this.clampGoal();
  }

  /** 键盘漫游：W/S 前后、A/D 左右、Q/E 升降（水平面移动，保持视线高度变化可控）。 */
  moveLocal(forward: number, right: number, up: number, dt: number, fast = false): void {
    if (!forward && !right && !up) return;
    this.tmpForward.copy(this.goalTarget).sub(this.goalPos);
    this.tmpForward.y = 0;
    if (this.tmpForward.lengthSq() < 1e-6) this.tmpForward.set(0, 0, -1);
    this.tmpForward.normalize();
    this.tmpRight.crossVectors(this.tmpForward, UP).normalize();
    const speed = (fast ? 4.8 : 2.2) * dt;
    this.tmpMove.set(0, 0, 0);
    this.tmpMove.addScaledVector(this.tmpForward, forward * speed);
    this.tmpMove.addScaledVector(this.tmpRight, right * speed);
    this.tmpMove.y += up * speed;
    this.goalTarget.add(this.tmpMove);
    this.goalPos.add(this.tmpMove);
    this.clampGoal();
  }

  private clampGoal(): void {
    // 真实实验室房间（8×6m）在场景中的范围：x 1.3..9.6，z -6.7..-0.5
    this.goalTarget.x = THREE.MathUtils.clamp(this.goalTarget.x, 1.4, 9.5);
    this.goalTarget.z = THREE.MathUtils.clamp(this.goalTarget.z, -6.55, -0.65);
    this.goalTarget.y = THREE.MathUtils.clamp(this.goalTarget.y, 0.25, 2.9);
    this.goalPos.x = THREE.MathUtils.clamp(this.goalPos.x, 1.5, 9.45);
    this.goalPos.z = THREE.MathUtils.clamp(this.goalPos.z, -6.55, -0.65);
    this.goalPos.y = THREE.MathUtils.clamp(this.goalPos.y, 0.4, 3.0);
  }

  update(dt: number): void {
    const k = 1 - Math.exp(-SMOOTH * Math.min(dt, 0.05));
    this.camera.position.lerp(this.goalPos, k);
    this.lookTarget.lerp(this.goalTarget, k);
    this.camera.lookAt(this.lookTarget);
    if (Math.abs(this.camera.fov - this.goalFov) > 0.01) {
      this.camera.fov = THREE.MathUtils.lerp(this.camera.fov, this.goalFov, k);
      this.camera.updateProjectionMatrix();
    }
  }

  getPose(): CameraPoseSnapshot {
    return {
      pos: [this.camera.position.x, this.camera.position.y, this.camera.position.z],
      target: [this.lookTarget.x, this.lookTarget.y, this.lookTarget.z],
      fov: this.camera.fov,
    };
  }

  /** 视口（HUD 两栏之间的可见区）。传 viewport 时用 setViewOffset 把工位居中到该子矩形；
   *  不传则清除偏移、按整屏宽高比。 */
  resize(
    aspect: number,
    viewport?: { x: number; y: number; w: number; h: number; fullW: number; fullH: number },
  ): void {
    const cam = this.camera;
    if (viewport && viewport.w > 0 && viewport.h > 0) {
      cam.setViewOffset(viewport.fullW, viewport.fullH, viewport.x, viewport.y, viewport.w, viewport.h);
      cam.aspect = viewport.w / viewport.h;
    } else {
      cam.clearViewOffset();
      cam.aspect = aspect;
    }
    cam.updateProjectionMatrix();
  }
}