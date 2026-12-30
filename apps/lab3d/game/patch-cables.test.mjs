import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {createPatchCables} from './patch-cables.js';

test('plug shoulders, recessed sockets and undersides have no see-through gaps', t => {
  const board = new THREE.Group();
  const cables = createPatchCables(board, 0, new THREE.Box3());
  t.after(() => cables.dispose());
  const wire = cables.create(0);
  cables.layout(wire, new THREE.Vector3(), new THREE.Vector3(2, 1, cables.height), 0, 1, []);
  board.updateMatrixWorld();

  for (const {group} of [wire.aPlug, wire.bPlug]) {
    const surfaces = group.children.filter(mesh => mesh.visible);
    const h = cables.height;
    function hit(x, y, z, dx, dy, dz) {
      const ray = new THREE.Raycaster(group.position.clone().add(new THREE.Vector3(x, y, z)),
        new THREE.Vector3(dx, dy, dz).normalize());
      const first = ray.intersectObjects(surfaces, false)[0];
      return first && first.point.z - group.position.z;
    }
    assert.ok(hit(0, 0, h + .1, 0, 0, -1) < h - .05, 'socket stays recessed');
    for (let i = 0; i < 48; i++) {
      const a = 2 * Math.PI * i / 48, x = Math.cos(a), y = Math.sin(a);
      assert.ok(hit(.234*x, .234*y, h + .1, 0, 0, -1) > h - .02, 'top meets shell');
      assert.ok(hit(0, 0, h, 2*x, 2*y, -1) > h - .08, 'socket has an inner wall');
      assert.ok(hit(.17*x, .17*y, -.1, 0, 0, 1) < .01, 'base closes around pin');
    }
  }
});
