import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createNavigation, createFirstPaint, foregroundClock} from './transition.js';

const bench={screen:'bench',lab:'08'};
const selection={screen:'selection'};

test('duplicate intents coalesce and only the latest queued commit runs',async()=>{
  const nav=createNavigation();
  const first=nav.begin(bench);
  assert.equal(nav.begin(bench),null);
  let finish;
  const work=nav.serialize(first,()=>new Promise(resolve=>{finish=resolve;}));
  await Promise.resolve();
  const second=nav.begin(selection);
  const discarded=nav.serialize(second,()=>assert.fail('superseded commit'));
  const third=nav.begin(bench);
  assert.ok(third.id>first.id);
  assert.equal(first.signal.aborted,true);
  finish();
  await work;
  await assert.rejects(discarded,{name:'AbortError'});
  await nav.serialize(third,()=>nav.complete(third));
  assert.equal(nav.begin(bench),null);
});

test('same course reentry waits for its own render and abort rejects late frames',async()=>{
  const controller=new AbortController();
  const old=createFirstPaint(1,controller.signal);
  const latest=createFirstPaint(2);
  assert.equal(latest.confirm(1),false);
  controller.abort();
  assert.equal(old.confirm(1),false);
  await assert.rejects(old.firstPaint,{name:'AbortError'});
  assert.equal(latest.confirm(2),true);
  await latest.firstPaint;
});

test('hidden time is excluded from the deadline',()=>{
  let now=0;
  const clock=foregroundClock(()=>now);
  now=800;clock.setVisible(false);
  now=32000;assert.equal(clock.elapsed(),800);
  clock.setVisible(true);now+=700;
  assert.equal(clock.elapsed(),1500);
});

test('a failed request can retry the same target with a new identity',()=>{
  const nav=createNavigation();
  const first=nav.begin(bench);
  nav.fail(first,selection);
  const retry=nav.begin(bench);
  assert.equal(first.signal.aborted,true);
  assert.ok(retry.id>first.id);
});
