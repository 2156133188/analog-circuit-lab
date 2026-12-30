import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {createChipHolder} from './chip-holder.js';

function setup() {
  const board = new THREE.Group();
  const box = new THREE.Mesh(new THREE.BoxGeometry(20, 12, 2));
  const chip = new THREE.Mesh(new THREE.BoxGeometry(.02, .008, .012));
  board.add(box);
  let power = false;
  const notices = [];
  const holder = createChipHolder({
    board, chip, box, installedPosition: new THREE.Vector3(3, 0, 1),
    rotation: 0, powered: () => power, notify: message => notices.push(message),
    changed() {}, redraw() {}
  });
  board.updateMatrixWorld(true);
  const rayAt = point => new THREE.Ray(point.clone().add(new THREE.Vector3(0, 0, 20)), new THREE.Vector3(0, 0, -1));
  const {home, pocket, seat} = holder.positions;
  const rays = {tray: rayAt(home), pad: rayAt(pocket), socket: rayAt(seat), away: rayAt(new THREE.Vector3(20, 20, 0))};
  function click(ray, phase, installed) {
    assert.ok(holder.describe(ray), 'chip holder provides a hover hint');
    assert.equal(holder.press(ray), true);
    assert.equal(holder.phase, phase);
    assert.equal(holder.installed, installed);
    board.updateMatrixWorld(true);
  }
  function finish(ray, phase, installed) {
    assert.equal(holder.update(.18, ray), true);
    assert.equal(holder.update(.18, ray), true);
    assert.equal(holder.phase, phase);
    assert.equal(holder.installed, installed);
    board.updateMatrixWorld(true);
  }
  return {board, holder, rays, click, finish, chip, notices, setPower: value => { power = value; }};
}

test('installed chip can be left in place while repeatedly picking up and parking the holder', () => {
  const {holder, rays, click, finish} = setup();
  click(rays.tray, 'tool', false);
  click(rays.pad, 'chip', false);
  click(rays.socket, 'chip', false);
  finish(rays.socket, 'return', true);
  click(rays.pad, 'parked', true);
  for (const parkAt of [rays.tray, rays.pad, rays.pad, rays.tray]) {
    click(rays.tray, 'extract', true);
    assert.match(holder.describe(rays.socket), /拔出/);
    assert.match(holder.describe(rays.pad), /归位/);
    click(parkAt, 'parked', true);
    assert.equal(holder.active, false);
    assert.equal(holder.describe(rays.socket), '');
    assert.equal(holder.press(rays.socket), false);
  }
});

test('empty pad is a return target even for a direct press in extract', () => {
  const {holder, rays} = setup();
  holder.setInstalled(true);
  assert.equal(holder.press(rays.tray), true);
  assert.equal(holder.phase, 'extract');
  assert.equal(holder.press(rays.pad), true);
  assert.equal(holder.phase, 'parked');
  assert.equal(holder.installed, true);
});

test('parking removes the carried holder from pointer rays before the next render', () => {
  const {board, holder, rays, click} = setup();
  holder.setInstalled(true);
  click(rays.tray, 'extract', true);
  holder.update(.1, rays.socket);
  board.updateMatrixWorld(true);

  const grip = board.getObjectByName('DIP-8 芯片夹具').children[0];
  const gripTop = grip.localToWorld(new THREE.Vector3(0, 0, .13));
  const raycaster = new THREE.Raycaster(gripTop.clone().add(new THREE.Vector3(0, 0, 10)), rays.socket.direction);
  assert.ok(raycaster.intersectObject(grip).length > 0);
  assert.equal(holder.press(rays.pad), true);
  assert.equal(holder.active, false);
  assert.equal(raycaster.intersectObject(grip).length, 0);
});

test('extraction can be followed by reinsertion or returning the chip to the pad', () => {
  const {holder, rays, click, finish} = setup();
  holder.setInstalled(true);
  for (let i = 0; i < 3; i++) {
    click(rays.tray, 'extract', true);
    click(rays.socket, 'extract', true);
    click(rays.pad, 'extract', true);
    finish(rays.socket, 'chip', false);
    if (i === 1) {
      click(rays.pad, 'return', false);
      click(rays.pad, 'parked', false);
      click(rays.tray, 'tool', false);
      click(rays.tray, 'parked', false);
      click(rays.tray, 'tool', false);
      click(rays.pad, 'chip', false);
    }
    click(rays.socket, 'chip', false);
    finish(rays.socket, 'return', true);
    click(rays.tray, 'parked', true);
  }
});

for (const installed of [false, true]) {
  const phase = installed ? 'extract' : 'chip';
  test(`power blocks ${installed ? 'extraction' : 'insertion'} and rolls back interrupted motion`, () => {
    const {holder, rays, click, finish, chip, notices, setPower} = setup();
    holder.setInstalled(installed);
    click(rays.tray, installed ? 'extract' : 'tool', installed);
    if (!installed) click(rays.pad, phase, installed);
    setPower(true);
    click(rays.socket, phase, installed);
    assert.match(notices.at(-1), /Esc.*关掉/);
    holder.update(.3, rays.socket);
    assert.equal(holder.installed, installed);

    setPower(false);
    click(rays.socket, phase, installed);
    holder.update(.15, rays.socket);
    setPower(true);
    assert.equal(holder.update(.02, rays.socket), true);
    assert.match(notices.at(-1), /操作中止/);
    assert.equal(holder.phase, phase);
    assert.equal(holder.installed, installed);
    if (installed) assert.ok(chip.parent.position.equals(holder.positions.seat));

    setPower(false);
    click(rays.socket, phase, installed);
    finish(rays.socket, installed ? 'chip' : 'return', !installed);
  });

  test(`cancel during ${installed ? 'extraction' : 'insertion'} parks the holder and restores the chip`, () => {
    const {holder, rays, click, chip} = setup();
    holder.setInstalled(installed);
    click(rays.tray, installed ? 'extract' : 'tool', installed);
    if (!installed) click(rays.pad, phase, installed);
    click(rays.socket, phase, installed);
    holder.update(.15, rays.socket);
    assert.equal(holder.cancel(), true);
    assert.equal(holder.phase, 'parked');
    assert.equal(holder.active, false);
    assert.equal(holder.installed, installed);
    assert.ok(chip.parent.position.equals(installed ? holder.positions.seat : holder.positions.pocket));
    assert.equal(holder.update(.3, rays.socket), false);
    assert.equal(holder.cancel(), false);
  });

  test(`restoring the same installed state cancels in-flight ${installed ? 'extraction' : 'insertion'}`, () => {
    const {holder, rays, click, chip} = setup();
    holder.setInstalled(installed);
    click(rays.tray, installed ? 'extract' : 'tool', installed);
    if (!installed) click(rays.pad, phase, installed);
    click(rays.socket, phase, installed);
    holder.update(.15, rays.socket);

    holder.setInstalled(installed);
    assert.equal(holder.update(.3, rays.socket), false);
    assert.equal(holder.phase, 'parked');
    assert.equal(holder.installed, installed);
    assert.ok(chip.parent.position.equals(installed ? holder.positions.seat : holder.positions.pocket));
  });
}
