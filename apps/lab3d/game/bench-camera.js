
import * as THREE from 'three';

const clamp=THREE.MathUtils.clamp;
const smooth=t=>t*t*(3-2*t);

export function snapshotView(camera,target){
  return {pos:camera.position.clone(),target:target.clone(),fov:camera.fov};
}

export function applyView(view,camera,target){
  camera.position.copy(view.pos);
  target.copy(view.target);
  camera.fov=view.fov;
}

export function sameView(a,b){
  return a.pos.distanceToSquared(b.pos)<1e-8&&a.target.distanceToSquared(b.target)<1e-8&&Math.abs(a.fov-b.fov)<1e-4;
}

function viewAngles(position,target){
  const vector=target.clone().sub(position);
  return {
    yaw:Math.atan2(vector.x,vector.y),
    pitch:Math.atan2(vector.z,Math.hypot(vector.x,vector.y)),
    distance:vector.length()
  };
}

function aboveBoard(from,to,deck){
  if(!deck)return 0;
  let lift=0;
  const samples=32;
  const top=deck.z+2;
  for(let i=1;i<samples;i++){
    const t=i/samples;
    const x=THREE.MathUtils.lerp(from.x,to.x,t),y=THREE.MathUtils.lerp(from.y,to.y,t);
    if(Math.abs(x-deck.x)>deck.width/2+1||Math.abs(y-deck.y)>deck.depth/2+1)continue;
    const z=THREE.MathUtils.lerp(from.z,to.z,t);
    lift=Math.max(lift,(top-z)/Math.sin(Math.PI*t)**2);
  }
  return Math.min(lift,18);
}

export function createViewTravel(from,to,deck){
  const a=viewAngles(from.pos,from.target),b=viewAngles(to.pos,to.target);
  const heading=Math.atan2(Math.sin(b.yaw-a.yaw),Math.cos(b.yaw-a.yaw));
  const length=from.pos.distanceTo(to.pos);
  const duration=clamp(.29+length*.0031,.32,.64);
  const lift=aboveBoard(from.pos,to.pos,deck);
  let elapsed=0;
  return (dt,camera,target)=>{
    elapsed=Math.min(duration,elapsed+dt);
    const time=elapsed/duration;
    const move=smooth(time);
    // The gaze leads the body slightly, then settles as the eye arrives.
    const turn=smooth(time+.5*time*(1-time));
    camera.position.lerpVectors(from.pos,to.pos,move);
    camera.position.z+=lift*Math.sin(Math.PI*move)**2;
    const yaw=a.yaw+heading*turn;
    const pitch=THREE.MathUtils.lerp(a.pitch,b.pitch,turn);
    const distance=THREE.MathUtils.lerp(a.distance,b.distance,move);
    const horizontal=Math.cos(pitch)*distance;
    target.set(Math.sin(yaw)*horizontal,Math.cos(yaw)*horizontal,Math.sin(pitch)*distance).add(camera.position);
    camera.fov=THREE.MathUtils.lerp(from.fov,to.fov,move);
    const done=time>=.999;
    if(done)applyView(to,camera,target);
    return done;
  };
}

