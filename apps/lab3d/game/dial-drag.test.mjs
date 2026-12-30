import test from 'node:test';
import assert from 'node:assert/strict';
import {createDialDrag} from './dial-drag.js';

function trace(points,radius){
  const move=createDialDrag({...points[0],radius});
  return points.slice(1).map(({x,y},i)=>move(x-points[i].x,y-points[i].y));
}

function arc(radius,start,sweep,count){
  return Array.from({length:count+1},(_,i)=>{
    const angle=(start+sweep*i/count)*Math.PI/180;
    return {x:radius*Math.cos(angle),y:radius*Math.sin(angle)};
  });
}

test('clockwise and counterclockwise circles never backtrack, including across 180 degrees',()=>{
  for(const direction of [1,-1])for(const radius of [10,55,150]){
    const steps=trace(arc(radius,170,360*direction,96),radius);
    assert.ok(steps.every(n=>n*direction>=0));
    assert.equal(steps.reduce((a,b)=>a+b,0),32*direction);
  }
});

test('reversing mid-drag reverses the steps without releasing the pointer',()=>{
  const forward=arc(40,-90,225,20);
  const steps=trace([...forward,...forward.slice(0,-1).reverse()]);
  assert.ok(steps.slice(0,20).every(n=>n>=0));
  assert.ok(steps.slice(20).every(n=>n<=0));
  assert.ok(steps.slice(20).some(n=>n<0));
  assert.equal(steps.reduce((a,b)=>a+b,0),0);
});

test('passing through the center rebases the angle without a half-turn jump',()=>{
  for(const middle of [[],[{x:1,y:0}]]){
    const steps=trace([{x:0,y:-32},...middle,{x:1,y:32},{x:-12,y:30}]);
    assert.ok(steps.slice(0,-1).every(n=>n===0));
    assert.ok(steps.at(-1)>0);
  }
});

test('straight center drags keep the original directions and 12 pixel detents',()=>{
  for(const [x,y,dir] of [[1,0,1],[0,-1,1],[-1,0,-1],[0,1,-1]]){
    const steps=trace([0,5,11,12,36,24].map(t=>({x:t*x,y:t*y})));
    assert.deepEqual(steps.map(n=>n*dir||0),[0,0,1,2,-1]);
  }
});

test('a center drag can turn into a circle without switching back to linear motion',()=>{
  for(const start of [0,90,180,270])for(const direction of [1,-1]){
    const steps=trace([{x:0,y:0},...arc(80,start,360*direction,128)],100).slice(1);
    assert.ok(steps.every(n=>n*direction>=0));
    assert.ok(steps.reduce((a,b)=>a+b,0)*direction>=29);
  }
});

test('the hub guard leaves room for a circular drag on a small board dial',()=>{
  const steps=trace(arc(4,90,180,12),7);
  assert.ok(steps.every(n=>n>=0));
  assert.ok(steps.reduce((sum,n)=>sum+n,0)>=15);
});
