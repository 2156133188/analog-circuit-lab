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

  /**
   * 锚点换算（anchors.json：blender Z-up → three Y-up）：`posThree = [x, z, -y]`。
   * - trainer.slot blender [6.20, 4.52, 0.7915] → three `(6.20, 0.7915, -4.52)`；
   * - bench.seat blender y=4.90（学生入座侧）→ three z=-4.90，比 trainer 更负，
   *   故学生侧是 three 的 **-Z 方向**，相机须置于 trainer 的 -Z 一侧（`ref.z - 1.40`），符号不可反。
   *
   * 首帧机位（按锚点实算，不用房间包围盒对角线——room box 含黑板/墙，会把相机抬到墙上）：
   * - 目标 `target = (ref.x + 0.02, ref.y + 0.08, ref.z)`：台面/仪器中心偏上（three y≈0.87m）；
   * - 相机 `pos = target + (+0.62, +0.78, -1.40)`：从训练箱正前偏右 0.62m、学生侧 -Z 1.40m
   *   斜前方俯看；y≈1.65m、水平偏移≈1.53m、到目标距离≈1.70m、俯角≈27°，FOV 45；
   * - 斜前方位使凳子靠背落到画面左侧边缘，不挡工位；若复核仍被挡，可把 x 偏移加到 0.75。
   * - 可调范围：高度偏移 0.75–0.95、后距 1.25–1.45、横向偏移 0.62–0.75；目标是完整工位、
   *   台面仪器全见，不是白墙，也不是凳子背面特写。
   * @param ref 工位参考点（trainer.slot 锚点，已换算到 three 坐标系）
   */
  setOverview(ref: THREE.Vector3): void {
    this.goalTarget.set(ref.x + 0.02, ref.y + 0.08, ref.z);
    this.goalPos.set(ref.x + 0.62, this.goalTarget.y + 0.78, this.goalTarget.z - 1.40);
    this.goalFov = this.baseFov;
    this.yaw = 0;
    this.pitch = 0;
    this.manualLook = false;
    // 加载完成立即 snap 到首帧位，不等平滑 lerp。
    this.snap();
  }

  /** 立即把相机摆到目标位（位置 / 注视点 / FOV / 投影矩阵一次就位）。 */
  snap(): void {
    this.camera.position.copy(this.goalPos);
    this.camera.lookAt(this.goalTarget);
    this.camera.fov = this.goalFov;
    this.camera.updateProjectionMatrix();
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
