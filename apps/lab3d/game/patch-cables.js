import * as THREE from 'three';

const colors = [0xc8453e, 0xe1a339, 0x3d80b1, 0x348266, 0x7756a9];
const radius = .085;
const segments = 56;
const sides = 8;
const particleCount = 28;
const stepSize = 1 / 60;
const gravity = 36;
const zAxis = new THREE.Vector3(0, 0, 1);
const samplePoint = new THREE.Vector3();
const samplePrev = new THREE.Vector3();
const sampleNext = new THREE.Vector3();
const midpoint = new THREE.Vector3();
const separation = new THREE.Vector3();

export function createPatchCables(board, surface, deckBounds) {
  const rubber = colors.map(color => new THREE.MeshStandardMaterial({ color, roughness: .58 }));
  const metal = new THREE.MeshStandardMaterial({ color: 0xc2c7cf, roughness: .3, metalness: .75 });
  const opening = new THREE.MeshStandardMaterial({ color: 0x161922, roughness: .82 });
  const socket = new THREE.RingGeometry(.103, .222, 20);
  const rim = new THREE.RingGeometry(.11, .15, 20);
  const pin = new THREE.CylinderGeometry(.074, .085, .24, 12).rotateX(Math.PI / 2);
  const shell = new THREE.CylinderGeometry(.248, .213, .64, 16, 1, true).rotateX(Math.PI / 2);
  const hole = new THREE.CircleGeometry(.106, 18);
  const boot = new THREE.CylinderGeometry(.089, .147, .29, 12).rotateZ(-Math.PI / 2);
  const ring = new THREE.Mesh(new THREE.RingGeometry(.27, .34, 24),
    new THREE.MeshBasicMaterial({ color: 0xa0ffc3, side: THREE.DoubleSide, depthWrite: false }));
  ring.visible = false;
  ring.userData.skipStationRaycast = ring.userData.pickOnly = true;
  board.add(ring);
  const geometry = [socket, rim, pin, shell, hole, boot];
  const materials = [...rubber, metal, opening];
  const wires = new Set();
  const fixedDelta = new THREE.Vector3();
  const tangent = new THREE.Vector3();
  const normal = new THREE.Vector3();
  const cross = new THREE.Vector3();
  const radial = new THREE.Vector3();

  function plug(material) {
    const group = new THREE.Group();
    const body = [];
    function piece(shape, finish, z, x = 0) {
      const mesh = new THREE.Mesh(shape, finish);
      mesh.position.set(x, 0, z);
      group.add(mesh);
      return mesh;
    }
    body.push(piece(shell, material, .32), piece(socket, material, .64),
      piece(rim, metal, .642), piece(boot, material, .36, .28));
    piece(pin, metal, -.09);
    piece(hole, opening, .555);
    const inlet = piece(hole, opening, .644);
    inlet.visible = false;
    return { group, body, inlet };
  }

  function updatePlug(wire, key, point, angle) {
    const item = wire[key];
    item.group.position.copy(point);
    item.group.rotation.z = angle;
    const exit = wire[key === 'aPlug' ? 'aExit' : 'bExit'];
    exit.set(Math.cos(angle), Math.sin(angle), 0).multiplyScalar(.424).add(point);
    exit.z += .36;
  }

  function sampleInto(wire, t, target) {
    const scaled = t * particleCount;
    const index = Math.min(particleCount - 1, Math.floor(scaled));
    return target.copy(wire.nodes[index]).lerp(wire.nodes[index + 1], scaled - index);
  }

  function buildSurface(wire) {
    for (let i = 0; i <= segments; i++) {
      sampleInto(wire, i / segments, samplePoint);
      sampleInto(wire, Math.min(1, (i + 1) / segments), sampleNext);
      sampleInto(wire, Math.max(0, (i - 1) / segments), samplePrev);
      tangent.subVectors(sampleNext, samplePrev).normalize();
      if (tangent.lengthSq() < .0001) tangent.set(1, 0, 0);
      normal.crossVectors(tangent, zAxis);
      if (normal.lengthSq() < .0001) normal.set(1, 0, 0);
      normal.normalize();
      cross.crossVectors(tangent, normal).normalize();
      for (let j = 0; j < sides; j++) {
        const angle = j * Math.PI * 2 / sides;
        radial.copy(normal).multiplyScalar(Math.cos(angle)).addScaledVector(cross, Math.sin(angle));
        const vertex = i * sides + j;
        wire.normals.setXYZ(vertex, radial.x, radial.y, radial.z);
        wire.positions.setXYZ(vertex, samplePoint.x + radius * radial.x,
          samplePoint.y + radius * radial.y, samplePoint.z + radius * radial.z);
      }
    }
    wire.positions.needsUpdate = wire.normals.needsUpdate = true;
    wire.bounds ??= new THREE.Box3();
    wire.bounds.setFromPoints(wire.nodes).expandByScalar(.57);
    wire.tube.geometry.boundingBox = wire.bounds;
    wire.tube.geometry.boundingSphere = wire.bounds.getBoundingSphere(
      wire.tube.geometry.boundingSphere ?? new THREE.Sphere());
    wire.dirty = false;
  }

  function floorAt(point) {
    const onBox = point.x >= deckBounds.min.x && point.x <= deckBounds.max.x &&
      point.y >= deckBounds.min.y && point.y <= deckBounds.max.y;
    return (onBox ? surface : .24) + radius;
  }

  function pinEnds(wire) {
    wire.nodes[0].copy(wire.aExit);
    wire.nodes[particleCount].copy(wire.bExit);
  }

  function settle(wire, dt) {
    const stepCount = Math.min(3, Math.ceil(dt / stepSize));
    for (let step = 0; step < stepCount; step++) {
      pinEnds(wire);
      for (let i = 1; i < particleCount; i++) {
        const point = wire.nodes[i];
        fixedDelta.subVectors(point, wire.previous[i]).multiplyScalar(.94);
        wire.previous[i].copy(point);
        point.add(fixedDelta);
        point.z -= gravity * stepSize * stepSize;
      }
      const length = wire.restLength / particleCount;
      for (let iteration = 0; iteration < 12; iteration++) {
        pinEnds(wire);
        for (let i = 0; i < particleCount; i++) {
          const left = wire.nodes[i], right = wire.nodes[i + 1];
          fixedDelta.subVectors(right, left);
          const distance = fixedDelta.length();
          if (distance < 1e-6) continue;
          fixedDelta.multiplyScalar((distance - length) / distance);
          if (i === 0) right.sub(fixedDelta);
          else if (i === particleCount - 1) left.add(fixedDelta);
          else {
            left.addScaledVector(fixedDelta, .5);
            right.addScaledVector(fixedDelta, -.5);
          }
        }
        // A weak bending constraint gives the silicone cable a broad curve.
        for (let i = 2; i < particleCount - 1; i++) {
          midpoint.addVectors(wire.nodes[i - 1], wire.nodes[i + 1]).multiplyScalar(.5);
          wire.nodes[i].lerp(midpoint, .085);
        }
        for (let i = 1; i < particleCount; i++) {
          const point = wire.nodes[i];
          point.z = Math.max(point.z, floorAt(point));
        }
        pinEnds(wire);
      }
      for (let i = 1; i < particleCount; i++) {
        const point = wire.nodes[i];
        if (point.z <= floorAt(point) + .001) wire.previous[i].z = point.z;
      }
    }
    wire.dirty = true;
  }

  function create(color) {
    const material = rubber[color % rubber.length];
    const mesh = new THREE.Group();
    const jacket = new THREE.BufferGeometry();
    const positions = new THREE.BufferAttribute(new Float32Array((segments + 1) * sides * 3), 3)
      .setUsage(THREE.DynamicDrawUsage);
    const normals = new THREE.BufferAttribute(new Float32Array(positions.array.length), 3)
      .setUsage(THREE.DynamicDrawUsage);
    jacket.setAttribute('position', positions);
    jacket.setAttribute('normal', normals);
    const indices = [];
    for (let i = 0; i < segments; i++) for (let j = 0; j < sides; j++) {
      const a = i * sides + j, b = i * sides + (j + 1) % sides;
      indices.push(a, b, a + sides, b, b + sides, a + sides);
    }
    jacket.setIndex(indices);
    const tube = new THREE.Mesh(jacket, material);
    tube.frustumCulled = false;
    const wire = { mesh, tube, aPlug: plug(material), bPlug: plug(material), positions, normals,
      aExit: new THREE.Vector3(), bExit: new THREE.Vector3(), nodes: [], previous: [],
      dirty: true, awake: false, stillFor: 0, accumulator: 0, lastA: new THREE.Vector3(), lastB: new THREE.Vector3() };
    wire.mesh.add(tube, wire.aPlug.group, wire.bPlug.group);
    board.add(mesh);
    wires.add(wire);
    return wire;
  }

  function layout(wire, a, b, aSlot, bSlot, below, dt = 0) {
    const separationVector = separation.subVectors(b, a).setZ(0);
    const distance = separationVector.length();
    const angle = distance > .001 ? Math.atan2(separationVector.y, separationVector.x) : 0;
    const fan = slot => (slot % 2 ? 1 : -1) * Math.min(.94, Math.ceil(slot / 2) * .33);
    const aAngle = angle + fan(aSlot), bAngle = angle + Math.PI - fan(bSlot);
    updatePlug(wire, 'aPlug', a, aAngle);
    updatePlug(wire, 'bPlug', b, bAngle);
    if (wire.nodes.length === 0) {
      const span = wire.aExit.distanceTo(wire.bExit);
      wire.restLength = Math.max(span * 1.025, span + .45);
      for (let i = 0; i <= particleCount; i++) {
        const t = i / particleCount;
        const node = wire.aExit.clone().lerp(wire.bExit, t);
        node.z += Math.sin(Math.PI * t) * .14;
        node.z = Math.max(node.z, floorAt(node) + .35);
        wire.nodes.push(node);
        wire.previous.push(node.clone());
      }
      for (let i = 0; i < 150; i++) settle(wire, stepSize);
      wire.previous.forEach((point, index) => point.copy(wire.nodes[index]));
      wire.awake = false;
      wire.dirty = true;
    } else {
      const moved = wire.lastA.distanceToSquared(wire.aExit) > .0025 ||
        wire.lastB.distanceToSquared(wire.bExit) > .0025;
      if (moved) {
        wire.awake = true;
        wire.stillFor = 0;
      }
    }
    wire.lastA.copy(wire.aExit);
    wire.lastB.copy(wire.bExit);
    if (wire.dirty) buildSurface(wire);
    // `below` is retained in the signature so existing call sites keep their
    // stable insertion order when a cable rests on another one.
    void below;
    if (dt > 0) stepWire(wire, dt);
  }

  function stepWire(wire, dt) {
    if (!wire.awake) return;
    wire.stillFor += dt;
    wire.accumulator = Math.min(wire.accumulator + dt, .05);
    while (wire.accumulator >= stepSize) {
      settle(wire, stepSize);
      wire.accumulator -= stepSize;
    }
    if (wire.stillFor >= 1.2) {
      wire.awake = false;
      wire.accumulator = 0;
      wire.previous.forEach((point, index) => point.copy(wire.nodes[index]));
    }
    if (wire.dirty) buildSurface(wire);
  }

  function update(dt) {
    let moving = false;
    for (const wire of wires) {
      stepWire(wire, dt);
      moving ||= wire.awake;
    }
    return moving;
  }

  function remove(wire) {
    wires.delete(wire);
    wire.mesh.removeFromParent();
    wire.tube.geometry.dispose();
  }

  return { create, layout, remove, update, ring, height: .64,
    dispose() {
      for (const wire of wires) wire.tube.geometry.dispose();
      for (const item of [...geometry, ...materials]) item.dispose();
      wires.clear();
    }
  };
}
