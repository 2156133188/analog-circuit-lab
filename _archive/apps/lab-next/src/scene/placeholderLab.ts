/**
 * 占位实验台：真实 lab.glb / props 模型到位前的兜底几何。
 * 结构按真实工位布置；终端 / 设备节点挂 userData，供拾取与导线交互。
 */
import * as THREE from 'three';
import type { DeviceId, Endpoint, TerminalId } from '../types';

export const PLACEHOLDER_TERMINALS: Record<DeviceId, TerminalId[]> = {
  trainer: ['+V', '-V', '0V', 'IN', 'OUT', 'TP.B', 'TP.C', 'TP.E'],
  psu: ['+V', '-V', '0V'],
  afg: ['OUT', 'GND'],
  scope: ['CH1', 'CH2', 'GND'],
  dmm: ['VΩ', 'COM'],
  millivolt: ['IN', 'COM'],
};

export interface PlaceholderLab {
  group: THREE.Group;
  terminals: Map<Endpoint, THREE.Object3D>;
  devices: Map<DeviceId, THREE.Object3D>;
}

function makeLabel(text: string, color = '#e8edf2'): THREE.Sprite {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 64;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = 'rgba(10,12,16,0.7)';
  ctx.fillRect(0, 0, 256, 64);
  ctx.font = '28px sans-serif';
  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 128, 32);
  const tex = new THREE.CanvasTexture(canvas);
  const mat = new THREE.SpriteMaterial({ map: tex, depthTest: false });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(0.28, 0.07, 1);
  return sprite;
}

function box(
  w: number, h: number, d: number, color: number, roughness = 0.6,
): THREE.Mesh {
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(w, h, d),
    new THREE.MeshStandardMaterial({ color, roughness, metalness: 0.05 }),
  );
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

export function buildPlaceholderLab(): PlaceholderLab {
  const group = new THREE.Group();
  const terminals = new Map<Endpoint, THREE.Object3D>();
  const devices = new Map<DeviceId, THREE.Object3D>();

  // 地面
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(8, 6),
    new THREE.MeshStandardMaterial({ color: 0x2a2f36, roughness: 0.9 }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  group.add(floor);

  // 工作台
  const bench = box(3.0, 0.06, 1.2, 0x4a3f35, 0.7);
  bench.position.set(0, 0.78, 0);
  group.add(bench);
  const legs = box(2.9, 0.72, 1.1, 0x33383e, 0.8);
  legs.position.set(0, 0.36, 0);
  group.add(legs);

  // 实训板
  const trainer = box(0.5, 0.18, 0.35, 0x225566, 0.5);
  trainer.position.set(0, 0.9, 0.05);
  trainer.userData = { kind: 'device', device: 'trainer' };
  group.add(trainer);
  devices.set('trainer', trainer);

  // 实训板终端（顶面）
  const trainerTerms = PLACEHOLDER_TERMINALS.trainer;
  trainerTerms.forEach((term, i) => {
    const x = -0.2 + (i % 4) * 0.13;
    const z = 0.0 + Math.floor(i / 4) * 0.12;
    const dot = new THREE.Mesh(
      new THREE.CylinderGeometry(0.018, 0.018, 0.012, 16),
      new THREE.MeshStandardMaterial({ color: 0xcc3333, roughness: 0.4 }),
    );
    dot.position.set(x, 1.0, z);
    dot.userData = { kind: 'terminal', endpoint: { device: 'trainer', terminal: term } };
    group.add(dot);
    terminals.set({ device: 'trainer', terminal: term }, dot);
    const label = makeLabel(term);
    label.position.set(x, 1.05, z);
    group.add(label);
  });

  // 后排仪器
  const instrumentDefs: { id: DeviceId; label: string; x: number; color: number }[] = [
    { id: 'psu', label: '直流电源', x: -1.1, color: 0x3a4a5a },
    { id: 'afg', label: '信号源', x: -0.55, color: 0x4a3a5a },
    { id: 'scope', label: '示波器', x: 0.1, color: 0x2f4a4a },
    { id: 'dmm', label: '万用表', x: 0.7, color: 0x5a4a3a },
    { id: 'millivolt', label: '毫伏表', x: 1.2, color: 0x4a5a3a },
  ];
  for (const def of instrumentDefs) {
    const inst = box(0.45, 0.32, 0.3, def.color, 0.55);
    inst.position.set(def.x, 0.97, -0.42);
    inst.userData = { kind: 'device', device: def.id };
    group.add(inst);
    devices.set(def.id, inst);

    const label = makeLabel(def.label, '#9fc8ff');
    label.position.set(def.x, 1.18, -0.42);
    group.add(label);

    PLACEHOLDER_TERMINALS[def.id].forEach((term, i) => {
      const dot = new THREE.Mesh(
        new THREE.CylinderGeometry(0.016, 0.016, 0.012, 16),
        new THREE.MeshStandardMaterial({ color: 0xdddddd, roughness: 0.4 }),
      );
      dot.rotation.x = Math.PI / 2;
      dot.position.set(def.x - 0.12 + i * 0.12, 0.92, -0.26);
      dot.userData = { kind: 'terminal', endpoint: { device: def.id, terminal: term } };
      group.add(dot);
      terminals.set({ device: def.id, terminal: term }, dot);
    });
  }

  return { group, terminals, devices };
}
