import * as THREE from 'three';
import { worldPoint, stationAngle, worldPointInto, localPointInto } from './layout.js';
import { DMM_RED_SOCKETS, DMM_VOLTAGE_SOCKET } from './real-case-circuit.js';

// Reusable scratch values for the per-frame rope physics and tube updates so the
// hot loop performs zero temporary allocations.
const _lp=[0,0,0], _wp=[0,0,0], _lp2=[0,0,0];
const _pOld=new THREE.Vector3(), _pVel=new THREE.Vector3(), _link=new THREE.Vector3();
const _bendMid=new THREE.Vector3(), _bendOffset=new THREE.Vector3();
const _closestTmp=new THREE.Vector3(), _desired=new THREE.Vector3();
const _endTmp=new THREE.Vector3(), _tailTmp=new THREE.Vector3(), _startTmp=new THREE.Vector3(), _dirTmp=new THREE.Vector3();
const _aboveTmp=new THREE.Vector3();
const _frameAxis=new THREE.Vector3(), _frameVec=new THREE.Vector3(), _frameMat=new THREE.Matrix4();
const bncRibStart=1.05,bncRibStep=.075,bncRibWidth=.035;
const bncTail=bncRibStart+2*bncRibStep+bncRibWidth/2;
const TUBE_SEGMENTS=40, TUBE_RADIAL=7, TUBE_ROWS=TUBE_SEGMENTS+1, TUBE_COLS=TUBE_RADIAL+1;
const TUBE_VERTICES=TUBE_ROWS*TUBE_COLS;
const TUBE_INDICES=(()=>{
  const indices=new Uint16Array(TUBE_SEGMENTS*TUBE_RADIAL*6);
  let k=0;
  for(let j=1;j<=TUBE_SEGMENTS;j++){
    for(let i=1;i<=TUBE_RADIAL;i++){
      const a=TUBE_COLS*(j-1)+(i-1), b=TUBE_COLS*j+(i-1), c=TUBE_COLS*j+i, d=TUBE_COLS*(j-1)+i;
      indices[k++]=a;indices[k++]=b;indices[k++]=d;
      indices[k++]=b;indices[k++]=c;indices[k++]=d;
    }
  }
  return indices;
})();

// All positions are Blender centimetres, with Z up.
export function createLeads({ scene, course, courseTargets, boardBounds, extraSockets, getDmmSocket = () => DMM_VOLTAGE_SOCKET, onConnect = () => {}, onInteraction = () => {}, onWireEdit, lowPower = () => false }) {
  const data = window.BENCH_WIRING;
  if (!data) throw new Error('BENCH_WIRING must be loaded before leads.js');
  const v = a => new THREE.Vector3(...a);
  const mat = (color, roughness = .45, metalness = 0) => new THREE.MeshStandardMaterial({ color, roughness, metalness });
  const steel = mat(0x444d55, .24, .78), chrome = mat(0xb6bfc5, .22, .85), black = mat(0x171c20, .68), dark = mat(0x30383d, .48), red = mat(0xc83232, .48), yellow = mat(0xd9b342, .52), blue = mat(0x4480a7, .52);
  const group = new THREE.Group(); group.name = 'Interactive leads'; scene.add(group);
  const rayTargets = [], leads = [], markers = [];
  const specs = [
    ['psuPlus','psuPlus','psuPlus','banana',red,0xb62e30],
    ['psuMinus','psuMinus','psuMinus','banana',black,0x202428],
    ['genTip','gen','genTip','hook',yellow,0x282c2e],
    ['genGnd','gen','genGnd','clip',black,0x282c2e],
    ['ch1Tip','ch1','ch1Tip','hook',yellow,0x32383a],
    ['ch1Gnd','ch1','ch1Gnd','clip',black,0x32383a],
    ['ch2Tip','ch2','ch2Tip','hook',blue,0x32383a],
    ['ch2Gnd','ch2','ch2Gnd','clip',black,0x32383a],
    ['dmmRed','dmmRed','dmmRed','probe',red,0xc72c32],
    ['dmmBlack','dmmBlack','dmmBlack','probe',black,0x24292c]
  ];
  if(course.id==='01')specs.splice(0,2);
  if(course.dual&&course.mode!=='case')specs.push(['negMinus','negMinus','negMinus','banana',blue,0x4b7794],
    ['negCommon','negCommon','negCommon','banana',dark,0x767874]);
  if(course.meter)specs.push(['meterTip','meter','meterTip','hook',red,0x5a3131],
    ['meterGnd','meter','meterGnd','clip',black,0x5a3131]);
  const plugPositions={...data.plugs,negMinus:data.plugs.psuMinus,negCommon:data.plugs.psuPlus};
  const cyl = (r1,r2,h, material, z, parent, segments=16) => {
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,h,segments),material);
    mesh.rotation.x = Math.PI / 2; mesh.position.z = z; mesh.castShadow = true; parent.add(mesh); return mesh;
  };
  function connector(kind, color) {
    const obj = new THREE.Group();
    if (kind === 'banana') {
      cyl(.12,.12,.55,chrome,.32,obj); cyl(.22,.22,.28,steel,.68,obj);
      cyl(.33,.30,1.18,color,1.39,obj); cyl(.25,.30,.28,dark,2.11,obj);
      for(let i=0;i<3;i++) cyl(.338,.338,.035,dark,1.05+i*.23,obj);
      obj.userData.cableZ = 2.27;
    } else if (kind === 'probe') {
      cyl(.028,.08,1.65,chrome,.84,obj); cyl(.17,.10,.35,steel,1.82,obj);
      cyl(.32,.21,5.7,color,4.83,obj); cyl(.43,.43,.20,dark,2.18,obj);
      cyl(.25,.31,1.65,dark,8.47,obj); obj.userData.cableZ = 9.31;
    } else if (kind === 'hook') {
      cyl(.055,.055,.28,chrome,.20,obj); cyl(.13,.13,.24,steel,.45,obj);
      cyl(.20,.18,1.12,dark,1.13,obj); cyl(.215,.215,.23,color,1.66,obj);
      cyl(.16,.19,.24,dark,1.88,obj); obj.userData.cableZ = 2.03;
      const hook = new THREE.Mesh(new THREE.TorusGeometry(.12,.035,8,16,Math.PI*1.4),chrome); hook.position.set(.10,0,.14); hook.rotation.x = Math.PI/2; obj.add(hook);
    } else {
      cyl(.10,.10,.30,chrome,.20,obj); cyl(.18,.13,.30,steel,.48,obj);
      cyl(.22,.19,.90,black,1.05,obj); cyl(.16,.21,.20,dark,1.60,obj); obj.userData.cableZ = 1.72;
    }
    const hit = new THREE.Mesh(new THREE.CylinderGeometry(.46,.46,obj.userData.cableZ+.35,12),new THREE.MeshBasicMaterial({visible:false}));
    hit.rotation.x=Math.PI/2; hit.position.z=obj.userData.cableZ/2; obj.add(hit); rayTargets.push(hit);
    return {obj,hit};
  }
  const stationFor = plug => plug.startsWith('neg') ? 'negPsu' : plug.startsWith('psu') ? 'psu' : plug === 'gen' ? 'gen' : plug.startsWith('ch') ? 'scope' : 'dmm';
  const socketCache=new Map(), socketDirCache=new Map();
  const socket = plug => {
    let pos=socketCache.get(plug);
    if(!pos){
      pos=extraSockets[plug]?.position.clone() ?? v(worldPoint(stationFor(plug), plugPositions[plug]));
      socketCache.set(plug,pos);
    }
    return pos;
  };
  const socketDir = plug => {
    let dir=socketDirCache.get(plug);
    if(!dir){
      dir=extraSockets[plug]?.direction.clone() ?? (plug.startsWith('dmm') ? new THREE.Vector3(0,0,1) : new THREE.Vector3(0,-1,0).applyAxisAngle(new THREE.Vector3(0,0,1),stationAngle(stationFor(plug))));
      socketDirCache.set(plug,dir);
    }
    return dir;
  };
  function wire(color,radius) {
    const geometry=new THREE.BufferGeometry();
    const positions=new THREE.BufferAttribute(new Float32Array(TUBE_VERTICES*3),3).setUsage(THREE.DynamicDrawUsage);
    const normals=new THREE.BufferAttribute(new Float32Array(TUBE_VERTICES*3),3).setUsage(THREE.DynamicDrawUsage);
    geometry.setAttribute('position',positions);
    geometry.setAttribute('normal',normals);
    geometry.setIndex(new THREE.BufferAttribute(TUBE_INDICES.slice(),1));
    const mesh = new THREE.Mesh(geometry,mat(color,.7)); mesh.castShadow = true; mesh.frustumCulled=false; group.add(mesh);
    return {mesh,radius,last:null,positions,normals,
      samples:Array.from({length:TUBE_ROWS},()=>new THREE.Vector3()),
      tangents:Array.from({length:TUBE_ROWS},()=>new THREE.Vector3()),
      frameNormals:Array.from({length:TUBE_ROWS},()=>new THREE.Vector3()),
      binormals:Array.from({length:TUBE_ROWS},()=>new THREE.Vector3())};
  }
  function setWire(w, points) {
    let lastCoords=w.lastCoords;
    if(!lastCoords){lastCoords=new Float32Array(points.length*3);w.lastCoords=lastCoords;}
    let changed=false,idx=0;
    for(const p of points){
      if(!changed&&(Math.abs(p.x-lastCoords[idx])>0.005||Math.abs(p.y-lastCoords[idx+1])>0.005||Math.abs(p.z-lastCoords[idx+2])>0.005))changed=true;
      idx+=3;
    }
    if(!changed)return;
    idx=0;
    for(const p of points){lastCoords[idx]=p.x;lastCoords[idx+1]=p.y;lastCoords[idx+2]=p.z;idx+=3;}
    const samples=w.samples;
    if(!w.curve)w.curve=new THREE.CatmullRomCurve3(points,false,'centripetal');
    else w.curve.points=points;
    w.curve.updateArcLengths();
    for(let i=0;i<=TUBE_SEGMENTS;i++){
      w.curve.getPointAt(i/TUBE_SEGMENTS,samples[i]);
    }
    const tangents=w.tangents;
    for(let i=0;i<=TUBE_SEGMENTS;i++){
      if(i===0)tangents[i].subVectors(samples[1],samples[0]);
      else if(i===TUBE_SEGMENTS)tangents[i].subVectors(samples[TUBE_SEGMENTS],samples[TUBE_SEGMENTS-1]);
      else tangents[i].subVectors(samples[i+1],samples[i-1]);
      if(tangents[i].lengthSq()<1e-8)tangents[i].set(0,1,0);
      else tangents[i].normalize();
    }
    const frameNormals=w.frameNormals, binormals=w.binormals;
    const t0=tangents[0];
    let min=Number.MAX_VALUE,nx=0,ny=0,nz=0;
    const tx=Math.abs(t0.x);
    if(tx<=min){min=tx;nx=1;ny=0;nz=0;}
    const ty=Math.abs(t0.y);
    if(ty<=min){min=ty;nx=0;ny=1;nz=0;}
    const tz=Math.abs(t0.z);
    if(tz<=min){min=tz;nz=1;}
    _frameAxis.set(nx,ny,nz);
    _frameVec.crossVectors(t0,_frameAxis).normalize();
    frameNormals[0].crossVectors(t0,_frameVec).normalize();
    binormals[0].crossVectors(t0,frameNormals[0]).normalize();
    for(let i=1;i<=TUBE_SEGMENTS;i++){
      frameNormals[i].copy(frameNormals[i-1]);
      binormals[i].copy(binormals[i-1]);
      _frameVec.crossVectors(tangents[i-1],tangents[i]);
      if(_frameVec.length()>Number.EPSILON){
        _frameVec.normalize();
        const theta=Math.acos(THREE.MathUtils.clamp(tangents[i-1].dot(tangents[i]),-1,1));
        frameNormals[i].applyMatrix4(_frameMat.makeRotationAxis(_frameVec,theta));
      }
      binormals[i].crossVectors(tangents[i],frameNormals[i]);
    }
    const pos=w.positions.array, nrm=w.normals.array;
    const radius=w.radius;
    let out=0;
    for(let i=0;i<=TUBE_SEGMENTS;i++){
      const P=samples[i],N=frameNormals[i],B=binormals[i];
      for(let j=0;j<=TUBE_RADIAL;j++){
        const angle=j/TUBE_RADIAL*Math.PI*2;
        const sin=Math.sin(angle), cos=-Math.cos(angle);
        let x=cos*N.x+sin*B.x, y=cos*N.y+sin*B.y, z=cos*N.z+sin*B.z;
        const len=Math.hypot(x,y,z)||1;
        x/=len;y/=len;z/=len;
        nrm[out]=x;nrm[out+1]=y;nrm[out+2]=z;
        pos[out]=P.x+radius*x;pos[out+1]=P.y+radius*y;pos[out+2]=P.z+radius*z;
        out+=3;
      }
    }
    w.positions.needsUpdate=w.normals.needsUpdate=true;
  }
  // The board and meter are solids. The instruments are behind their sockets;
  // their leads emerge toward the user, so their tops must not lift the cable.
  function support(x,y,r=.1) {
    if(!courseTargets){
      localPointInto('board',x,y,0,_lp);
      if(_lp[0]>=-30-r && _lp[0]<=20+r && _lp[1]>=-28.9-r && _lp[1]<=4.1+r){
        worldPointInto('board',0,0,4.58+r,_wp);
        return _wp[2];
      }
    }
    if(boardBounds?.supports){
      for(const part of boardBounds.supports){
        if(Math.abs(x-part.x)<=part.width/2+r && Math.abs(y-part.y)<=part.depth/2+r)return part.z+r;
      }
    }else if(boardBounds && x>=boardBounds.min.x-r && x<=boardBounds.max.x+r &&
      y>=boardBounds.min.y-r && y<=boardBounds.max.y+r)return boardBounds.surface+r;
    // The VC9806+ stands upright on the desk. Its lower sockets sit above the
    // tabletop, but the probe cables must fall to the desk instead of treating
    // the meter's front panel as a raised support surface.
    return (x>=-40&&x<=91&&y>=-44&&y<=10 ? 1.0 : .24)+r;
  }
  // A damped position-based rope. Length is set once from the work area's reach,
  // while gravity, contact and constraint relaxation determine the slack shape.
  function rope(w,start,end,startDir,endDir,dt,slack=1.13,workReach=true,clearDmm=false) {
    const n=36;
    if(!w.aVec){w.aVec=new THREE.Vector3();w.bVec=new THREE.Vector3();}
    const a=w.aVec.copy(start).addScaledVector(startDir,1.35), b=w.bVec.copy(end).addScaledVector(endDir,1.25);
    const clearMeter=p=>{
      if(!clearDmm)return;
      localPointInto('dmm',p.x,p.y,p.z,_lp2);
      if(_lp2[0]>27.7&&_lp2[0]<38.3&&_lp2[1]>-27.5&&_lp2[1]<-7.6&&_lp2[2]<4.8)p.z=Math.max(p.z,4.82+w.radius);
    };
    const low=lowPower();
    if(!w.nodes) {
      const dist=a.distanceTo(b);
      const reach=workReach ? Math.max(...targets.map(p=>a.distanceTo(p.pos)))+5 : 0;
      w.length=Math.max(dist*slack, dist+(workReach?5:.5), reach);
      w.nodes=[]; w.prev=[];
      const d=_link.subVectors(b,a), side=new THREE.Vector3(-d.y,d.x,0).normalize();
      if(clearDmm){
        // Parked / connected DMM probes must not throw their slack loop over the
        // meter body or faceplate: bias the loop outward and toward the bench front.
        const mid=a.clone().add(b).multiplyScalar(.5);
        localPointInto('dmm',mid.x,mid.y,mid.z,_lp2);
        side.set(_lp2[0]>=33?.55:-.55,-1,0).normalize();
      }
      for(let i=0;i<=n;i++) {
        const t=i/n, p=a.clone().lerp(b,t).addScaledVector(side,Math.sin(t*Math.PI*2)*Math.sin(t*Math.PI)*Math.min(13,Math.sqrt(Math.max(0,w.length-dist)*dist)*.5));
        p.z=Math.max(support(p.x,p.y,w.radius),p.z);
        clearMeter(p);
        w.nodes.push(p); w.prev.push(p.clone());
      }
      w.shape=Array.from({length:n+3},()=>new THREE.Vector3());
      w.shapeNext=Array.from({length:n+3},()=>new THREE.Vector3());
      // Settle at creation, so the first rendered frame has no rising tails.
      for(let i=0;i<100;i++) step(1/60);
      w.lastA=a.clone();w.lastB=b.clone();w.awake=false;w.stillFor=0;w.accumulator=0;
    }
    const moved=w.lastA.distanceToSquared(a)>1e-6 || w.lastB.distanceToSquared(b)>1e-6;
    if(!moved && !w.awake && w.last!==null)return;
    if(moved){w.awake=true;w.stillFor=0;}
    else if(w.awake)w.stillFor+=dt;
    w.lastA.copy(a);w.lastB.copy(b);
    if(w.awake && dt>0){
      const substep=low?1/45:1/60;
      w.accumulator=Math.min(w.accumulator+dt,.05);
      while(w.accumulator>=substep){step(substep);w.accumulator-=substep;}
      if(w.stillFor>=.8){
        w.awake=false;w.accumulator=0;
        for(let i=0;i<=n;i++)w.prev[i].copy(w.nodes[i]);
      }
    }
    function step(h) {
      const nodes=w.nodes, prev=w.prev, segment=w.length/n;
      const iterations=low?9:14;
      nodes[0].copy(a); nodes[n].copy(b);
      for(let i=1;i<n;i++) {
        const p=nodes[i];
        _pOld.copy(p);
        _pVel.copy(p).sub(prev[i]).multiplyScalar(.90);
        p.add(_pVel); p.z-=72*h*h; prev[i].copy(_pOld);
      }
      for(let k=0;k<iterations;k++) {
        nodes[0].copy(a); nodes[n].copy(b);
        for(let i=0;i<n;i++) {
          _link.subVectors(nodes[i+1],nodes[i]);
          const d=_link.length()||1;
          _link.multiplyScalar((d-segment)/d);
          if(i===0) nodes[i+1].sub(_link);
          else if(i===n-1) nodes[i].add(_link);
          else {nodes[i].addScaledVector(_link,.5);nodes[i+1].addScaledVector(_link,-.5);}
        }
        // Bending stiffness spreads turns across several segments; the thicker
        // coaxial trunk resists tighter bends than the soft silicone branches.
        for(let i=2;i<n-1;i++) {
          _bendMid.addVectors(nodes[i-1],nodes[i+1]).multiplyScalar(.5);
          if(workReach) nodes[i].lerp(_bendMid,.055);
          else {
            _bendOffset.subVectors(nodes[i],_bendMid);
            const limit=segment*segment/(2*1.2);
            if(_bendOffset.length()>limit) nodes[i].copy(_bendMid).add(_bendOffset.setLength(limit));
          }
        }
        for(let i=1;i<n;i++) {
          const p=nodes[i];
          // Cables from the rear instruments pass beside the handheld meter.
          if(a.y>0){
            localPointInto('dmm',p.x,p.y,p.z,_lp2);
            if(_lp2[0]>27.9 && _lp2[0]<38.1 && _lp2[1]>-27.3 && _lp2[1]<-7.9 && _lp2[2]<4.65){
              worldPointInto('dmm',27.9,_lp2[1],_lp2[2],_wp);
              p.set(_wp[0],_wp[1],_wp[2]);
            }
          }
          const floor=support(p.x,p.y,w.radius);
          if(p.z<floor)p.z=floor;
          clearMeter(p);
        }
      }
      nodes[0].copy(a); nodes[n].copy(b);
    }
    // A compliant jacket bridges the point constraints instead of displaying
    // their tiny numerical zigzags. Keep both strain-relief tangents fixed.
    const shape=w.shape;
    shape[0].copy(start);shape[1].copy(a);
    for(let i=1;i<n;i++)shape[i+1].copy(w.nodes[i]);
    shape[n+1].copy(b);shape[n+2].copy(end);
    let current=shape,next=w.shapeNext;
    for(let pass=0;pass<12;pass++) {
      for(let i=0;i<shape.length;i++)next[i].copy(current[i]);
      for(let i=2;i<shape.length-2;i++) {
        next[i].copy(current[i]).multiplyScalar(.5).addScaledVector(current[i-1],.25).addScaledVector(current[i+1],.25);
        next[i].z=Math.max(next[i].z,support(next[i].x,next[i].y,w.radius));
        clearMeter(next[i]);
      }
      const swap=current;current=next;next=swap;
    }
    w.shape=current;w.shapeNext=next;
    setWire(w,current);
    w.last=true;
  }
  const branches = {};
  const dmmTails = {};
  for (const [id,plug,park,kind,color,cableColor] of specs) {
    const {obj,hit}=connector(kind,color); group.add(obj);
    const parking={psuPlus:[-51,-22,.55],psuMinus:[-47,-22,.55],genTip:[-42,-22,.55],genGnd:[-38,-22,.55],ch1Tip:[22,-31,.55],ch1Gnd:[25,-31,.55],ch2Tip:[28,-31,.55],ch2Gnd:[31,-31,.55],dmmRed:[44.6,-29.4,.55],dmmBlack:[44.6,-33.2,.55],negMinus:[41,-3,.55],negCommon:[46,-3,.55],meterTip:[9,-32,.55],meterGnd:[14,-32,.55]};
    if(course.mode==='case')Object.assign(parking,{genTip:[15,-5,.55],genGnd:[18,-5,.55]});
    const start=v(parking[id]);start.z=support(start.x,start.y)+.25;obj.position.copy(start);
    const idleQ=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,0,1),new THREE.Vector3(0,1,0)); obj.quaternion.copy(idleQ);
    const lead={id,plug,kind,obj,hit,start,position:start.clone(),wire:wire(cableColor,kind==='probe'?.085:.10),connected:null,slot:null,animation:null,idleQ,lag:null};
    hit.userData.lead=lead; leads.push(lead);
    if (['gen','ch1','ch2','meter'].includes(plug) && !branches[plug]) {
      const origin=socket(plug),dir=socketDir(plug);
      const start=origin.clone().addScaledVector(dir,bncTail);
      const split=origin.clone().addScaledVector(dir,9);
      split.z=support(split.x,split.y)+.23;
      const arc=new THREE.CubicBezierCurve3(start,start.clone().addScaledVector(dir,2.5),
        split.clone().addScaledVector(dir,-2.5),split);
      const trunk=new THREE.Mesh(new THREE.TubeGeometry(arc,40,.15,12,false),mat(cableColor,.7));
      trunk.castShadow=true;
      group.add(trunk);
      branches[plug]={split,dir};
      const jacket=new THREE.Mesh(new THREE.SphereGeometry(.24,12,8),dark); jacket.position.copy(split); group.add(jacket);
    }
  }
  // Instrument-side strain relief stays fixed to its socket.
  const dmmAlternates=DMM_RED_SOCKETS.filter(key=>key!==DMM_VOLTAGE_SOCKET&&extraSockets[key]);
  for(const plug of new Set([...specs.map(([,plug])=>plug),...dmmAlternates])) {
    const fixed=new THREE.Group(); fixed.position.copy(socket(plug)); fixed.quaternion.setFromUnitVectors(new THREE.Vector3(0,0,1),socketDir(plug)); group.add(fixed);
    if(plug.startsWith('dmm')){
      const isBlack=plug==='dmmBlack';
      cyl(.24,.24,.38,steel,.18,fixed);
      cyl(.30,.25,.52,isBlack?black:red,.62,fixed);
      cyl(.24,.24,.20,dark,.98,fixed);
      // Route the cable toward the front edge of the meter below its printed scale.
      const x=isBlack?34:plug===DMM_VOLTAGE_SOCKET?36.2:30.3;
      const split=v(worldPoint('dmm',[x,-28.6,0]));
      split.z=support(split.x,split.y)+.25;
      const points=[fixed.position.clone().addScaledVector(socketDir(plug),1.03),
        ...[[x,-26.2,4.9],[x,-27.6,3.4],[x,-28.4,2.1]].map(p=>v(worldPoint('dmm',p))),split];
      const tail=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points,false,'centripetal'),32,.14,7,false),
        mat(isBlack?0x24292c:0xc72c32,.7));
      tail.castShadow=true;
      group.add(tail);
      dmmTails[plug]={split,dir:new THREE.Vector3(-1,-.15,0).normalize(),fixed,tail};
    }else if(extraSockets[plug]?.kind==='bnc'){
      cyl(.56,.56,.42,chrome,.17,fixed,32);
      cyl(.61,.61,.17,steel,.43,fixed,32);
      cyl(.43,.54,.26,dark,.64,fixed,24);
      cyl(.28,.43,.42,black,.94,fixed,20);
      for(let i=0;i<3;i++)cyl(.31-.019*i,.31-.019*i,bncRibWidth,dark,bncRibStart+i*bncRibStep,fixed,20);
    }else{
      cyl(.24,.24,.38,steel,.18,fixed); cyl(.30,.25,.52,dark,.62,fixed); cyl(.24,.24,.20,black,.98,fixed);
    }
  }
  let activeDmmSocket;
  function requestedDmmSocket(){
    const key=getDmmSocket();
    return dmmTails[key]&&DMM_RED_SOCKETS.includes(key)?key:DMM_VOLTAGE_SOCKET;
  }
  const targets = courseTargets ?? Object.entries(data.points).map(([id,pos])=>({id,slot:id,pos:v(worldPoint('board',pos))}));
  // Physically separate ground contacts all represent the same electrical node.
  if(!courseTargets)data.grounds.forEach((pos,i)=>{ if(i) targets.push({id:'gnd',slot:'gnd'+i,pos:v(worldPoint('board',pos))}); });
  const densePanel=course.mode==='case';
  function makeMarker(inner,outer) {
    const ring=new THREE.Mesh(new THREE.RingGeometry(inner,outer,32),new THREE.MeshBasicMaterial({color:0x7ee7ff,transparent:true,opacity:0,depthWrite:false,side:THREE.DoubleSide}));
    ring.visible=false;
    group.add(ring);
    markers.push(ring);
    return ring;
  }
  const candidateMarker=densePanel?makeMarker(.26,.34):null;
  if(!densePanel)for(const target of targets) {
    target.marker=makeMarker(.48,.60);
    target.marker.position.copy(target.pos);
    target.marker.position.z+=.065;
  }
  const cursor = new THREE.Mesh(new THREE.RingGeometry(.20,.28,24),new THREE.MeshBasicMaterial({color:0xffda70,transparent:true,opacity:.85,side:THREE.DoubleSide,depthWrite:false}));
  cursor.visible=false; group.add(cursor);
  let held=null, candidate=null, hovered=null, hoverChanged=false, pointerPoint=new THREE.Vector3(), time=0, heldConverging=false, markerAnimating=false;
  const plane=new THREE.Plane(new THREE.Vector3(0,0,1),-6.8);
  const uprightQ=new THREE.Quaternion();
  const handQ=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,0,1),new THREE.Vector3(0,.65,.76).normalize());
  const tmp=new THREE.Vector3();
  function pointer(raycaster) {
    // Follow the work plane; never put a connector below the tabletop.
    if(raycaster?.ray.intersectPlane(plane,tmp)) {
      pointerPoint.copy(tmp); pointerPoint.x=THREE.MathUtils.clamp(pointerPoint.x,-61,61); pointerPoint.y=THREE.MathUtils.clamp(pointerPoint.y,-38,3.5); pointerPoint.z=6.8;
    }
    return pointerPoint;
  }
  function closest(point, raycaster) {
    // Generous hover radius for the densely packed case sockets: aiming within
    // about a fingertip of a jack should still snap to the nearest one.
    let best=null, dist=densePanel ? 1.05 : courseTargets?1.45:2.7;
    for(const target of targets) {
      if(held?.kind==='banana' && leads.some(l=>l!==held && l.kind==='banana' && (l.slot===target.slot || l.animation?.slot===target.slot))) continue;
      if(raycaster&&_closestTmp.subVectors(target.pos,raycaster.ray.origin).dot(raycaster.ray.direction)<0)continue;
      const d=courseTargets&&raycaster ? raycaster.ray.distanceToPoint(target.pos) : Math.hypot(point.x-target.pos.x,point.y-target.pos.y); if(d<dist){dist=d;best=target;}
    }
    return best;
  }
  // Picking up a seated probe opens the circuit immediately, but moving it to
  // another socket should only create one undo entry.
  let pickup=null;
  function origin(lead) {
    const port=lead.animation?.target??lead.connected;
    return {type:'lead',id:lead.id,port,position:port===null?(lead.animation?.to??lead.obj.position).toArray():null};
  }
  function finishPickup(port) {
    if(pickup&&pickup.port!==port)onWireEdit?.(pickup);
    pickup=null;
  }
  function setHeld(lead) {
    pickup=origin(lead);
    if(lead.connected!==null){
      lead.connected=null; lead.slot=null; onConnect(lead.id,null);
      lead.detach={from:lead.obj.position.clone(),axis:new THREE.Vector3(0,0,1).applyQuaternion(lead.obj.quaternion),elapsed:0};
    }
    lead.animation=null; held=lead; candidate=null;onInteraction();
  }
  function pickHit(raycaster) {
    const hit=raycaster.intersectObjects(rayTargets,false)[0];
    return hit ? {id:hit.object.userData.lead.id,distance:hit.distance,point:hit.point} : null;
  }
  function pick(raycaster) { return pickHit(raycaster)?.id || null; }
  function hover(raycaster) {
    if(held) return candidate?.id || null;
    const id=pick(raycaster); const next=leads.find(l=>l.id===id)||null;
    hoverChanged=hoverChanged||next!==hovered;
    hovered=next;
    return id;
  }
  function press(raycaster) {
    if(!held) { const id=pick(raycaster); const lead=leads.find(l=>l.id===id); if(!lead)return false; setHeld(lead); pointer(raycaster); return true; }
    pointer(raycaster); candidate=closest(pointerPoint,raycaster);
    const lead=held; held=null; cursor.visible=false;
    if(candidate) {
      // Separate the handles of the two high-impedance probes sharing IN.
      // Their tips still touch the same contact, and either remains selectable.
      const tilt={genTip:-.38,ch1Tip:.38,dmmRed:-.26,dmmBlack:.26};
      const angle=tilt[lead.id]??0;
      const seatQ=angle ? new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),angle) : uprightQ;
      lead.animation={from:lead.obj.position.clone(),to:candidate.pos.clone(),target:candidate.id,slot:candidate.slot,fromQ:lead.obj.quaternion.clone(),toQ:seatQ,elapsed:0,duration:.38};
    } else {
      // Drop visibly on the work surface at the selected position. Nudge the
      // drop point sideways if another loose lead already rests there so two
      // connectors never end up stacked on the same spot.
      if(lead.connected!==null){lead.connected=null;lead.slot=null;onConnect(lead.id,null);}
      const spot=pointerPoint.clone();
      // The probe's handle extends behind the pointer along +Y. If it would
      // overhang the deck, seat the whole lead on the deck near its front edge;
      // otherwise the handle ends up hidden beneath the case lip at table height.
      let height=support(spot.x,spot.y)+.17,deck=null;
      const body=lead.obj.userData.cableZ||2;
      if(support(spot.x,spot.y+body)>support(spot.x,spot.y)+.5){
        const part=boardBounds?.supports?.find(p=>Math.abs(spot.x-p.x)<=p.width/2+.1&&Math.abs(spot.y+body-p.y)<=p.depth/2+.1);
        if(part){spot.y=part.y-part.depth/2+.6;deck=part;}
      }
      // Spread loose connectors across the deck/bench so their hit cylinders never
      // stack (a pile of probes makes the guided target impossible to pick).
      const resting=o=>o.animation?.target===null?o.animation.to:o.obj.position;
      const busy=p=>leads.some(o=>o!==lead&&o.connected===null&&(!o.animation||o.animation.target===null)&&
        Math.hypot(resting(o).x-p.x,resting(o).y-p.y)<2.6);
      if(busy(spot)){
        const minX=deck?deck.x-deck.width/2+.8:spot.x-12,maxX=deck?deck.x+deck.width/2-.8:spot.x+12;
        outer:for(let step=1;step<20;step++)for(const dir of [-1,1]){
          const x=spot.x+dir*step*3;
          if(x<minX||x>maxX)continue;
          if(!busy({x,y:spot.y})){spot.x=x;break outer;}
        }
      }
      height=support(spot.x,spot.y)+.17;
      lead.animation={from:lead.obj.position.clone(),to:spot.clone().setZ(height),target:null,fromQ:lead.obj.quaternion.clone(),toQ:lead.idleQ,elapsed:0,duration:.35};
    }
    finishPickup(lead.animation.target);
    candidate=null;onInteraction();return true;
  }
  function cancel() {
    if(!held)return;
    finishPickup(null);
    const lead=held; held=null; cursor.visible=false; candidate=null;onInteraction();
    lead.animation={from:lead.obj.position.clone(),to:lead.start.clone(),target:null,fromQ:lead.obj.quaternion.clone(),toQ:lead.idleQ,elapsed:0,duration:.4};
  }
  function reset() {
    pickup=null;
    held=null; candidate=null; cursor.visible=false;
    for(const lead of leads) {
      if(lead.connected!==null) onConnect(lead.id,null);
      lead.connected=null; lead.slot=null; lead.animation={from:lead.obj.position.clone(),to:lead.start.clone(),target:null,fromQ:lead.obj.quaternion.clone(),toQ:lead.idleQ,elapsed:0,duration:.4};
    }
  }
  function setConnection(id,port,animate=true) {
    const lead=leads.find(item=>item.id===id);
    const target=port===null?null:targets.find(item=>item.id===port);
    if(!lead||(port!==null&&!target))return false;
    if(held)cancel();
    if(animate){
      const before=origin(lead);
      if(before.port!==port)onWireEdit?.(before);
    }
    lead.detach=null;
    const angle={genTip:-.38,ch1Tip:.38,dmmRed:-.26,dmmBlack:.26}[id]??0;
    const orientation=target?new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),angle):lead.idleQ;
    lead.slot=null;
    if(animate){
      if(lead.connected!==null){lead.connected=null;onConnect(id,null);}
      lead.animation={from:lead.obj.position.clone(),to:(target?.pos??lead.start).clone(),target:port,
        slot:target?.slot,fromQ:lead.obj.quaternion.clone(),toQ:orientation,elapsed:0,duration:.38};
      onInteraction();
    }else{
      lead.animation=null;lead.connected=port;lead.slot=target?.slot??null;
      lead.obj.position.copy(target?.pos??lead.start);lead.obj.quaternion.copy(orientation);
    }
    return true;
  }
  function undoLead(before=pickup) {
    if(!before)return;
    const {id,port,position}=before;
    const lead=leads.find(item=>item.id===id);
    const previous=lead.connected;
    pickup=held=candidate=null;
    cursor.visible=false;
    setConnection(id,port,false);
    if(position)lead.obj.position.fromArray(position);
    update(0,null);
    if(previous!==port)onConnect(id,port);
    onInteraction();
  }
  function update(elapsed,raycaster) {
    const dt=Math.min(.05,Math.max(0,elapsed||0)); time+=dt;hoverChanged=false;
    const redSocket=requestedDmmSocket();
    if(activeDmmSocket!==redSocket){
      activeDmmSocket=redSocket;
      for(const plug of DMM_RED_SOCKETS){
        const route=dmmTails[plug];
        if(route)route.fixed.visible=route.tail.visible=plug===redSocket;
      }
    }
    heldConverging=false;markerAnimating=false;
    if(held && raycaster) {
      const p=pointer(raycaster); candidate=closest(p,raycaster);
      const desired=_desired.copy(p);
      if(candidate) {const strength=1-THREE.MathUtils.clamp(Math.hypot(p.x-candidate.pos.x,p.y-candidate.pos.y)/2.7,0,1); desired.lerp(candidate.pos,strength*.62); desired.z+=.35;}
      if(held.detach) {
        const d=held.detach; d.elapsed+=dt; const t=Math.min(1,d.elapsed/.23);
        held.obj.position.copy(d.from).addScaledVector(d.axis,2.0*t);
        if(t===1) held.detach=null;
        heldConverging=t<1;
      } else {
        held.obj.position.lerp(desired,1-Math.exp(-dt*10));
        held.obj.quaternion.slerp(handQ,1-Math.exp(-dt*8));
        heldConverging=held.obj.position.distanceToSquared(desired)>1e-4||Math.abs(held.obj.quaternion.dot(handQ))<0.9999;
      }
      cursor.visible=true; cursor.position.copy(desired); cursor.position.z+=.05;
    }
    if(candidateMarker){
      candidateMarker.visible=!!(held&&candidate);
      candidateMarker.material.opacity=candidateMarker.visible ? .9 : 0;
      if(candidateMarker.visible){
        candidateMarker.position.copy(candidate.pos);
        candidateMarker.position.z+=.065;
      }
    }else for(const target of targets) {
      const selected=held && candidate===target;
      const opacity=held ? (selected ? .95 : .34) : 0;
      const previous=target.marker.material.opacity;
      const next=THREE.MathUtils.lerp(previous,opacity,Math.min(1,dt*10));
      target.marker.material.opacity=next;
      target.marker.visible=next>.015;
      if(Math.abs(next-opacity)>.003||Math.abs(next-previous)>1e-4)markerAnimating=true;
      const s=selected?1.12+.10*Math.sin(time*7):1; target.marker.scale.setScalar(s);
    }
    for(const lead of leads) {
      if(lead.animation) {
        const a=lead.animation; a.elapsed+=Math.max(0,elapsed||0); const t=Math.min(1,a.elapsed/a.duration), eased=t*t*(3-2*t);
        if(a.target!==null) {
          const above=_aboveTmp.copy(a.to);above.z+=2;
          if(t<.65) { const u=t/.65; lead.obj.position.lerpVectors(a.from,above,u*u*(3-2*u)); lead.obj.quaternion.slerpQuaternions(a.fromQ,a.toQ,u); }
          else { const u=(t-.65)/.35; lead.obj.position.lerpVectors(above,a.to,u*u*(3-2*u)); lead.obj.quaternion.copy(a.toQ); }
        } else { lead.obj.position.lerpVectors(a.from,a.to,eased); lead.obj.position.z+=Math.sin(Math.PI*t)*.6; lead.obj.quaternion.slerpQuaternions(a.fromQ,a.toQ,eased); }
        if(t===1){lead.animation=null; if(a.target!==null){lead.connected=a.target;lead.slot=a.slot;onConnect(lead.id,a.target);}}
      }
      // localToWorld must reflect this frame's connector pose, not the previous render.
      lead.obj.updateMatrixWorld(true);
      _endTmp.set(0,0,lead.obj.userData.cableZ);
      lead.obj.localToWorld(_endTmp);
      _tailTmp.set(0,0,1).applyQuaternion(lead.obj.quaternion).normalize();
      const dmmTail=dmmTails[lead.plug===DMM_VOLTAGE_SOCKET?activeDmmSocket:lead.plug];
      const branch=branches[lead.plug];
      if(branch) _startTmp.copy(branch.split).addScaledVector(branch.dir,-1.35);
      else if(dmmTail) _startTmp.copy(dmmTail.split);
      else _startTmp.copy(socket(lead.plug)).addScaledVector(socketDir(lead.plug),1.08);
      if(branch) _dirTmp.copy(branch.dir);
      else if(dmmTail) _dirTmp.copy(dmmTail.dir);
      else _dirTmp.copy(socketDir(lead.plug));
      rope(lead.wire,_startTmp,_endTmp,_dirTmp,_tailTmp,dt,1.13,true,lead.plug.startsWith('dmm'));
      if(lead===hovered && !held) lead.obj.scale.setScalar(1.06); else lead.obj.scale.setScalar(1);
    }
  }
  update(0,null);
  let traced=null;
  function trace(id){
    if(traced)traced.material.emissive.setHex(0);
    traced=leads.find(lead=>lead.id===id)?.wire.mesh??null;
    if(traced)traced.material.emissive.setHex(0xb37435);
  }
  function leadPosition(id){
    const lead=leads.find(item=>item.id===id);
    return lead?lead.obj.localToWorld(new THREE.Vector3(0,0,lead.obj.userData.cableZ*.5)):null;
  }
  return {trace,leadPosition,pick,pickHit,hover,press,update,cancel,reset,setConnection,undoLead,
    get connecting(){return leads.some(lead=>lead.animation);},
    get moving(){return activeDmmSocket!==requestedDmmSocket() || hoverChanged || heldConverging || markerAnimating ||
      leads.some(l=>l.animation||l.wire.awake);},
    get candidate(){return candidate?.id||null;},get candidateLabel(){return candidate?.label; },get targets(){return targets},get held(){return held?.id||null;},markers,group,info:{negMinus:{name:'负电源 −V 蓝线'},negCommon:{name:'负电源 0V 灰线'},meterTip:{name:'交流毫伏表测量夹'},meterGnd:{name:'交流毫伏表地夹'},psuPlus:{name:'电源正极',color:'红色'},psuMinus:{name:'电源负极',color:'黑色'},genTip:{name:'信号源探头',color:'黄色'},genGnd:{name:'信号源地夹',color:'黑色'},ch1Tip:{name:'示波器 CH1 探头',color:'黄色'},ch1Gnd:{name:'CH1 地夹',color:'黑色'},ch2Tip:{name:'示波器 CH2 探头',color:'蓝色'},ch2Gnd:{name:'CH2 地夹',color:'黑色'},dmmRed:{name:'万用表红表笔',color:'红色'},dmmBlack:{name:'万用表黑表笔',color:'黑色'}}};
}




