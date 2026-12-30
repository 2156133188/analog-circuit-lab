import * as THREE from 'three';
import {controlPicker,controlVisuals} from './devices.js';
import {analogCaseData} from './analog-case-data.js';
import {analogNetwork} from './analog-network.js';
import {emptyReading} from './real-case-circuit.js';
import {addCaseComponents} from './case-components.js';
import {createChipHolder} from './chip-holder.js';
import {createPatchCables} from './patch-cables.js';

const path='game/assets/analog-v2/';
const slideTravel=.003616;
const slideStartsRight=new Set(['CE.FEEDBACK','SW.FREE']);
const slideIds=new Set([...slideStartsRight,'DIFF.TAIL','OTL.BOOT']);

function splitSliderBody(mesh){
  const geometry=mesh.geometry;
  const positions=geometry.attributes.position;
  const fixed=[],moving=[];
  for(let index=0;index<(geometry.index?.count??positions.count);index+=3){
    const triangle=[index,index+1,index+2].map(offset=>geometry.index?.getX(offset)??offset);
    const target=triangle.every(vertex=>positions.getY(vertex)>.0034)?moving:fixed;
    target.push(...triangle);
  }
  const body=mesh.clone();
  mesh.geometry=geometry.clone().setIndex(fixed);
  body.geometry=geometry.clone().setIndex(moving);
  body.name=mesh.name+' · slider';
  mesh.parent.add(body);
  return body;
}

let assetPromise;
async function json(url,signal){
  const response=await fetch(url,{signal});
  if(!response.ok)throw new Error('无法读取 '+url+'（'+response.status+'）');
  return response.json();
}

export async function loadAnalogCase({loader,root,course,state,notify,redraw,onReading,onWireEdit,signal}){
  assetPromise??=Promise.all([json(path+'geometry.json'),loader.loadAsync(path+'trainer.glb')])
    .catch(error=>{assetPromise=null;throw error;});
  const [[geometry,source],kit]=await Promise.all([assetPromise,json('game/assets/real-case/kits/'+course.id+'.json',signal)]);
  signal?.throwIfAborted();
  const panel=analogCaseData(course.id,geometry,kit);
  const board=new THREE.Group();
  board.name=geometry.model;
  board.userData.station='board';
  root.add(board);
  const box=source.scene.clone(true);
  box.rotation.x=Math.PI/2;
  box.scale.setScalar(100);
  box.position.set(-8,-18,1.04);
  board.add(box);
  board.updateWorldMatrix(true,true);
  const surface=box.position.z+geometry.deckHeight*100;
  const world=p=>box.localToWorld(new THREE.Vector3(p.x,p.y,p.z));
  const targets=panel.ports.map(p=>({...p,slot:p.id,pos:world(p)}));
  const byId=new Map(targets.map(p=>[p.id,p]));
  const controls=[];
  const sharedGeometries=new Set(),sharedMaterials=new Set();
  source.scene.traverse(node=>{
    if(!node.isMesh)return;
    sharedGeometries.add(node.geometry);
    for(const material of [].concat(node.material))sharedMaterials.add(material);
  });
  box.traverse(node=>{if(node.isMesh)node.userData.skipStationRaycast=true;});
  const settingDefaults={power:false,bias:.5,balance:0,tail:'resistor',feedback:.5,dc1:0,dc2:0,freeSwitch:false,chip:false,
    rotary:Object.fromEntries(panel.pots.map(p=>[p.id,.5]))};
  let settings=structuredClone(settingDefaults);
  state.realCaseRevision=0;
  function changed(message){
    state.realCaseRevision++;
    if(message)notify(message);else onReading?.();
    redraw?.();
  }
  const assigned=new Map(panel.bindings.map(([port,net])=>[net,port]));
  // Point the displayed loose components at the designated physical terminals.
  if(course.id==='01'){
    for(const {id,net} of kit.ports)assigned.set(net,panel.terminal(id));
  }
  const samples=kit.components.filter(part=>course.id==='01'||['Cdiff','RCparallel'].includes(part.ref));
  if(samples.length)addCaseComponents(board,{assigned,parts:samples.map(part=>({...part,nets:part.terminals.split('|')}))},byId);
  let chipHolder;
  if(course.id==='08'||course.introChip){
    try{
      const chipSpec=course.introChip?(await json('game/assets/real-case/kits/08.json')).chip:kit.chip;
      const {scene:chip}=await loader.loadAsync(chipSpec.asset);
      const seat=geometry.sockets.find(socket=>socket.u===497&&socket.v===609);
      chipHolder=createChipHolder({board,chip,box,surface:box.position.z,installedPosition:new THREE.Vector3(seat.x,.05635,seat.z),
        rotation:0,socketName:'第二组 8P',powered:()=>settings.power||state.psuOn||state.negOn,
        notify,redraw,changed(message){settings.chip=chipHolder.installed;changed(message);}});
    }catch(error){
      if(!course.introChip)throw error;
      notify('夹片暂不可用，可继续入门练习。');
    }
  }
  const deckBounds=new THREE.Box3().setFromObject(box);
  const sockets=geometry.sockets.map(seat=>({
    center:world(seat),halfWidth:seat.u===1074?1.03:seat.u===756?.9:.52,halfDepth:.52
  }));
  const cables=createPatchCables(board,surface,deckBounds,sockets);
  const ring=cables.ring;
  const jumps=new Map();
  const stacks=new Map();
  let nextColor=0,pending=null;
  const signature=(a,b)=>[a,b].sort().join('/');
  const atSocket=(port,slot=stacks.get(port.id)?.length??0)=>port.pos.clone().add(new THREE.Vector3(0,0,slot*cables.height));
  const pointerPlane=new THREE.Plane(new THREE.Vector3(0,0,1),-(surface+.53));
  const pointerPoint=new THREE.Vector3(),endPoint=new THREE.Vector3(),aim=new THREE.Vector3();
  const connectorRay=new THREE.Raycaster();

  function showPatchTarget(target,disconnect=false){
    ring.visible=!!target;
    ring.material.color.setHex(disconnect?0xff7a66:0xa0ffc3);
  }
  function cancelPatch(){
    if(!pending)return false;
    cables.remove(pending.wire);
    pending=null;
    showPatchTarget(null);
    redraw?.();
    return true;
  }
  function relayCables(){
    stacks.clear();
    const lower=[];
    for(const wire of jumps.values()){
      for(const id of [wire.a,wire.b])if(!stacks.has(id))stacks.set(id,[]);
      const left=stacks.get(wire.a),right=stacks.get(wire.b);
      cables.layout(wire,atSocket(byId.get(wire.a),left.length),atSocket(byId.get(wire.b),right.length),
        left.length,right.length,lower);
      left.push(wire);right.push(wire);lower.push(wire);
    }
  }
  function snapshotPatches(){
    const wires=[...jumps.values()];
    return {patches:wires.map(({a,b})=>[a,b]),patchColors:wires.map(w=>w.color)};
  }
  function restorePatches({patches,patchColors}){
    cancelPatch();
    // Insertion order determines which plug is on top at a shared socket.
    const previous=new Map(jumps);
    jumps.clear();
    patches.forEach(([a,b],i)=>{
      const key=signature(a,b),existing=previous.get(key),color=patchColors?.[i];
      if(existing&&existing.a===a&&(color==null||color===existing.color)){
        jumps.set(key,existing);
        previous.delete(key);
      }else{
        changePatch(a,b,true,cables.create(color??nextColor++),false);
      }
      if(color!=null)nextColor=Math.max(nextColor,color+1);
    });
    for(const wire of previous.values())cables.remove(wire);
    relayCables();
  }
  function changePatch(a,b,connected,loose,relay=true){
    const key=signature(a,b),existing=jumps.get(key);
    if(!!existing===connected)return;
    if(relay)onWireEdit?.({type:'patch',connected,...snapshotPatches()});
    if(existing){
      cables.remove(existing);
      jumps.delete(key);
    }else{
      const wire=loose??cables.create(nextColor++);
      wire.a=a;wire.b=b;
      wire.mesh.name=byId.get(a).label+' → '+byId.get(b).label;
      jumps.set(key,wire);
    }
    if(relay)relayCables();
  }
  const terminal=panel.terminal;
  function closest(ray,limit){
    let best=null,distance=.39;
    for(const port of targets){
      aim.copy(port.pos);
      aim.z+=(stacks.get(port.id)?.length??0)*cables.height;
      const depth=aim.sub(ray.origin).dot(ray.direction);
      if(depth<=0||depth>limit)continue;
      aim.add(ray.origin);
      const d=ray.distanceToPoint(aim);
      if(d<distance){distance=d;best={port,distance:depth,offset:d};}
    }
    return best;
  }
  function pickPatch(ray,limit=Infinity){
    const socketHit=closest(ray,limit);
    if(pending){
      if(socketHit){
        const {port,distance}=socketHit;
        if(port.id===pending.port.id)return {action:'cancel',distance};
        const wire=jumps.get(signature(port.id,pending.port.id));
        if(wire)return {action:'disconnect',port,wire,distance};
        return {action:'finish',port,distance};
      }
      connectorRay.ray.copy(ray);
      const plug=pending.wire.bPlug;
      const hit=connectorRay.intersectObjects([...plug.body,plug.inlet],false)[0];
      // The free plug follows the pointer. Allow a small margin around the grip.
      aim.copy(plug.group.position);
      aim.z+=.32;
      if(hit||ray.distanceToPoint(aim)<.58)return {action:'cancel',distance:hit?.distance??ray.origin.distanceTo(aim)};
      return null;
    }
    if(socketHit)return {action:'start',...socketHit};
    let nearest=null;
    for(const wire of jumps.values()){
      if(!ray.intersectsBox(wire.bounds))continue;
      const nodes=wire.centers;
      // Leave the segments next to both plugs to the socket interaction.
      for(let i=2;i<nodes.length-3;i++){
        if(ray.distanceSqToSegment(nodes[i],nodes[i+1],aim)>.22**2)continue;
        const distance=ray.origin.distanceTo(aim);
        if(distance<=limit&&(!nearest||distance<nearest.distance))nearest={action:'remove',wire,distance};
      }
    }
    return nearest;
  }
  function movePatch(ray,dt,limit){
    if(!pending)return false;
    const {wire,port}=pending;
    const start=atSocket(port);
    const target=closest(ray,limit)?.port;
    const snap=target&&target!==port?target:null;
    if(snap){
      endPoint.copy(atSocket(snap));
      ring.position.copy(endPoint);
      ring.position.z+=.035;
    }else if(ray.intersectPlane(pointerPlane,pointerPoint)){
      endPoint.set(THREE.MathUtils.clamp(pointerPoint.x,start.x-65,start.x+65),
        THREE.MathUtils.clamp(pointerPoint.y,start.y-65,start.y+65),surface+.53);
      // Show both ends as soon as a lead is picked up.
      if(endPoint.distanceToSquared(start)<.24)endPoint.set(start.x+1.32,start.y-.30,start.z+.24);
    }else endPoint.copy(wire.bPlug.group.position);
    const ringChanged=ring.visible!==!!snap;
    showPatchTarget(snap,!!snap&&jumps.has(signature(port.id,snap.id)));
    if(!ringChanged&&pending.target===snap&&wire.bPlug.group.position.distanceToSquared(endPoint)<.0004)return false;
    const end=wire.bPlug.group.position.clone().lerp(endPoint,dt>0?1-Math.exp(-dt*28):1);
    pending.moving=end.distanceToSquared(endPoint)>.0004;
    pending.target=snap;
    cables.layout(wire,start,end,stacks.get(port.id)?.length??0,stacks.get(snap?.id)?.length??0,jumps.values());
    redraw?.();
    return true;
  }
  function setPatch(a,b,connected){
    a=terminal(a);b=terminal(b);
    if(a===b||!byId.has(a)||!byId.has(b))return false;
    cancelPatch();
    if(jumps.has(signature(a,b))!==connected){
      changePatch(a,b,connected);
      changed((connected?'已接通 ':'已拔出 ')+byId.get(a).label+' → '+byId.get(b).label);
    }
    return true;
  }
  function patch(hit){
    const {action,port,wire}=hit;
    if(action==='start'){
      const loose=cables.create(nextColor++);
      const start=atSocket(port);
      pending={port,wire:loose,target:null};
      cables.layout(loose,start,start.clone().add(new THREE.Vector3(1.32,-.30,.24)),stacks.get(port.id)?.length??0,0,jumps.values());
      notify('已插入 '+port.label+' · 移到另一孔位接线，点击悬空接头取消');
    }else if(action==='cancel'){
      cancelPatch();
    }else if(action==='remove'||action==='disconnect'){
      if(action==='disconnect')cancelPatch();
      setPatch(wire.a,wire.b,false);
    }else if(action==='finish'){
      const first=pending.port;
      const loose=pending.wire;
      pending=null;showPatchTarget(null);
      changePatch(first.id,port.id,true,loose);
      changed('已接通 '+first.label+' → '+port.label);
    }
    return true;
  }
  function describePatch(hit){
    switch(hit?.action){
      case 'start':return hit.port.label+(stacks.has(hit.port.id)?' · 点击叠插跳线（再点已连孔可拔线）':' · 点击插入跳线');
      case 'finish':return pending.port.label+' → '+hit.port.label+' · 点击接入';
      case 'cancel':return '点击接头取消接线';
      case 'disconnect':return pending.port.label+' ↔ '+hit.port.label+' 已连通 · 点击拔出此跳线';
      case 'remove':return hit.wire.mesh.name+' · 点击线身拔线';
      default:return pending?'移到孔位接线 · 点击悬空接头取消':null;
    }
  }
  const MOVABLE_MATERIALS={
    'CE.BIAS':['黑色注塑','旋钮棱纹','深孔'],
    'CE.BIAS2':['黑色注塑','旋钮棱纹','深孔'],
    'POT2':['黑色注塑','旋钮棱纹','深孔'],
    'POT.1K':['缎光铝','镀镍接线座'],
    'POT.10K':['缎光铝','镀镍接线座'],
    'POT.100K':['缎光铝','镀镍接线座'],
    'POT.1M':['缎光铝','镀镍接线座'],
    'DC.1':['压铸钢','缎光铝'],
    'DC.2':['压铸钢','缎光铝'],
    'DIFF.ZERO':['黄铜','孔壁'],
    'CE.FEEDBACK':['旋钮棱纹'],
    'DIFF.TAIL':['旋钮棱纹'],
    'OTL.BOOT':['旋钮棱纹'],
    'SW.FREE':['旋钮棱纹'],
    'POWER':['旋钮棱纹','丝印 / 暖白']
  };
  const visuals=[];
  for(const spec of geometry.controls){
    const id=spec.id, obj=box.getObjectByName(spec.node);
    const allowed=MOVABLE_MATERIALS[id];
    const movable=[];
    const isSlide=slideIds.has(id);
    if(obj&&allowed){
      const wanted=new Set(allowed);
      obj.traverse(node=>{if(node.isMesh&&wanted.has(node.material?.name))movable.push(node);});
      if(isSlide){
        let body;
        obj.traverse(node=>{if(node.isMesh&&node.material?.name==='黑色注塑')body=node;});
        if(body)movable.push(splitSliderBody(body));
      }
    }
    const targets=movable.length?movable:(obj?[obj]:[]);
    const origins=targets.map(part=>({part,position:part.position.clone(),rotation:part.rotation.clone()}));
    const mesh=controlPicker(spec.width*100,spec.height*100);
    mesh.position.copy(world(spec));mesh.position.z+=.055;
    mesh.userData.deviceKey='case:'+id;
    board.add(mesh);
    const isDial=spec.kind==='dial';
    const key={POWER:'power','CE.BIAS':'bias','CE.BIAS2':'bias2','POT2':'feedback',
      'DIFF.ZERO':'balance','DIFF.TAIL':'tail','DC.1':'dc1','DC.2':'dc2',
      'CE.FEEDBACK':'ceFeedback','OTL.BOOT':'otlBootstrap','SW.FREE':'freeSwitch'}[id];
    const read=()=>key?(settings[key]??(isDial?.5:false)):settings.rotary[id];
    function view(){
      if(!origins.length)return;
      const value=read();
      for(const {part,position,rotation} of origins){
        part.position.copy(position);part.rotation.copy(rotation);
        if(isDial)part.rotation.y+=(key?.startsWith('dc')?value/10:value-(key==='balance'?0:.5))*-4.6;
        else if(spec.kind==='rocker'&&value){
          const angle=.22,pivot=.0048;
          part.rotation.x+=angle;
          part.position.y+=pivot*(1-Math.cos(angle));
          part.position.z-=pivot*Math.sin(angle);
        }else if(isSlide){
          const right=id==='DIFF.TAIL'?value==='current':value!==true;
          part.position.x+=slideTravel*(Number(right)-Number(slideStartsRight.has(id)));
        }
      }
    }
    visuals.push(view);
    const label=()=>{
      const v=read();
      if(id==='POWER')return '总电源 · '+(v?'开':'关');
      if(id==='DIFF.TAIL')return '尾电流 · '+(v==='current'?'恒流源':'尾电阻');
      if(id==='POT2')return spec.label+' · '+((1-v)*10).toFixed(2)+' kΩ';
      if(key?.startsWith('dc'))return spec.label+' · '+v.toFixed(2)+' V';
      if(!isDial)return spec.label+' · '+(v?'通':'断');
      return spec.label+' · '+Math.round((key==='balance'?(v+1)/2:v)*100)+'%';
    };
    controls.push({key:'case:'+id,mesh,visuals:controlVisuals(targets),top:true,label,kind:isDial?'dial':'button',
      execute(dir){
        const prev=read();
        if(id==='DIFF.TAIL')settings.tail=prev==='current'?'resistor':'current';
        else if(!isDial)settings[key]=!prev;
        else if(key?.startsWith('dc'))settings[key]=THREE.MathUtils.clamp(prev+dir*.1,-5,5);
        else if(key)settings[key]=THREE.MathUtils.clamp(prev+dir*.025,key==='balance'?-1:0,1);
        else settings.rotary[id]=THREE.MathUtils.clamp(prev+dir*.025,0,1);
        view();updateLamps();changed(label());
      }});
  }
  const lamps=[];
  for(const spec of geometry.indicators)box.getObjectByName(spec.node)?.traverse(node=>{
    if(!node.isMesh||!node.material.emissive)return;
    const color=node.material.color;
    if(Math.max(color.r,color.g,color.b)<.04)return;
    node.material=node.material.clone();
    node.material.emissive.copy(color);
    lamps.push(node.material);
  });
  function updateLamps(){for(const lamp of lamps)lamp.emissiveIntensity=settings.power?1.6:0;}
  updateLamps();
  let worker,closed=false,busy=false,queued,revision=0,solvedRevision=0,measurementKey;
  let reading=emptyReading();
  let preferredBackend='ngspice', solverBackend='loading', ngspiceReady=false, lastNet=null, lastWasPreview=false;
  let solveTimer=0, warmupTimer=0, activeJob=null;
  function clearSolveTimer(){if(solveTimer){clearTimeout(solveTimer);solveTimer=0;}}
  function ensureWorker(){
    if(worker||closed)return worker;
    worker=new Worker(new URL('./real-case-solver.js?v=ui-29',import.meta.url),{type:'module'});
    worker.onmessage=({data})=>{
      if(closed)return;
      if(data?.type==='backend'){
        if(data.backend==='ngspice')ngspiceReady=true;
        if(preferredBackend==='ngspice'){
          solverBackend=data.backend;
          if(data.backend==='ngspice'&&lastWasPreview&&lastNet&&!busy){
            revision++;
            queued={generation:revision,net:lastNet,backendMode:'ngspice'};
            send();
          }
        }
        return;
      }
      clearSolveTimer();
      busy=false;activeJob=null;
      if(data.backend&&preferredBackend==='ngspice')solverBackend=data.backend;
      else if(preferredBackend==='js')solverBackend='js';
      if(data.generation===revision){
        solvedRevision=data.generation;
        lastWasPreview=!!data.preview;
        Object.assign(reading,data.reading);onReading?.();redraw?.();
      }
      send();
    };
    worker.onerror=error=>{
      clearSolveTimer();
      const failedJob=activeJob;
      busy=false;activeJob=null;worker?.terminate();worker=null;
      if(failedJob&&failedJob.backendMode==='ngspice'){
        solverBackend='js-fallback';
        queued={...failedJob,backendMode:'js'};
        send();
        return;
      }
      queued=null;solvedRevision=revision;
      reading.fault='无法启动电路计算：'+(error?.message||'Worker 异常');notify(reading.fault);
    };
    return worker;
  }
  function send(){
    if(busy||!queued||closed)return;
    const w=ensureWorker();
    if(!w)return;
    const job=queued;queued=null;
    busy=true;activeJob=job;
    const timeoutMs=job.backendMode==='ngspice'?(job.net?.oscillator?10000:5000):8000;
    clearSolveTimer();
    solveTimer=setTimeout(()=>{
      if(closed||activeJob!==job)return;
      worker?.terminate();worker=null;
      busy=false;activeJob=null;
      if(job.backendMode==='ngspice'){
        solverBackend='js-fallback';
        queued={...job,backendMode:'js'};
        send();
      }else{
        solvedRevision=revision;
        reading.fault='电路求解超时，请检查接线';onReading?.();redraw?.();
      }
    },timeoutMs);
    w.postMessage(job);
  }
  // Silently warm up ngspice WASM in background after initial 3D frame so first paint is never blocked.
  const scheduleWarmup=typeof requestIdleCallback==='function'
    ? cb=>{warmupTimer=requestIdleCallback(cb,{timeout:1200});}
    : cb=>{warmupTimer=setTimeout(cb,400);};
  scheduleWarmup(()=>{
    warmupTimer=0;
    if(closed||preferredBackend!=='ngspice')return;
    ensureWorker()?.postMessage({type:'warmup'});
  });
  function setSolverBackend(mode){
    const next=mode==='js'?'js':'ngspice';
    preferredBackend=next;
    solverBackend=next==='js'?'js':(ngspiceReady?'ngspice':'loading');
    if(next==='ngspice')ensureWorker()?.postMessage({type:'warmup'});
    if(lastNet&&!closed){
      revision++;
      queued={generation:revision,net:lastNet,backendMode:next};
      send();
    }
    return solverBackend;
  }
  function measure(){
    const key=JSON.stringify([state.leads,state.genOn,state.vpp,state.frequency,state.waveform,state.genOffset,state.genDuty,
      state.psuOn,state.voltage,state.negOn,state.negativeVoltage,state.dmmMode,state.dmmRange,state.dmmSocket,state.realCaseRevision]);
    if(key===measurementKey)return reading;
    measurementKey=key;
    const net=analogNetwork(panel,kit,state,[...jumps.values()].map(({a,b})=>[a,b]),settings);
    reading=net.reading;
    revision++;
    const measured=['ch1','ch2','meter'].some(id=>net.lead[id+'Tip']&&net.lead[id+'Gnd'])||
      net.lead.dmmRed&&net.lead.dmmBlack;
    if(!measured||reading.fault){lastNet=null;lastWasPreview=false;queued=null;solvedRevision=revision;}
    else{lastNet=net;lastWasPreview=false;queued={generation:revision,net,backendMode:preferredBackend};send();}
    return reading;
  }
  function equivalent(a,b){
    a=terminal(a);b=terminal(b);
    if(a===b)return true;
    const left=byId.get(a)?.net,right=byId.get(b)?.net;
    if(!left||!right)return false;
    const reached=new Set([left]);
    let count;
    do{
      count=reached.size;
      for(const {a,b} of jumps.values()){
        const u=byId.get(a).net,v=byId.get(b).net;
        if(reached.has(u)||reached.has(v)){reached.add(u);reached.add(v);}
      }
    }while(reached.size!==count);
    return reached.has(right);
  }
  function setPower(enabled){
    if(settings.power!==enabled)controls.find(control=>control.key==='case:POWER').execute(1);
    return settings.power===enabled;
  }
  const bounds=new THREE.Box3().setFromObject(box);
  const extent=bounds.getSize(new THREE.Vector3()),center=bounds.getCenter(new THREE.Vector3());
  // The exact sockets are resolved separately. Use one cabinet volume for
  // pointer occlusion so a glance across the box doesn't raycast the full GLB.
  const proxyHeight=surface-bounds.min.z;
  const pickSurface=new THREE.Mesh(new THREE.BoxGeometry(extent.x,extent.y,proxyHeight),
    new THREE.MeshBasicMaterial({visible:false}));
  pickSurface.position.set(center.x,center.y,surface-proxyHeight/2);
  pickSurface.userData.noShadow=true;
  board.add(pickSurface);
  const supports=[{x:center.x,y:center.y,width:extent.x,depth:extent.y,z:surface}];
  return {board,targets,controls,chipHolder,sockets:{},sharedGeometries,sharedMaterials,supports,surface,focusBounds:bounds,
    chipAnchor:()=>chipHolder?.guideAnchor?.()??null,
    schematicBackend:'analog-v2',schematicAliases:panel.lookup,schematicParts:[...panel.passives,...panel.pots],
    terminal,pickPatch,describePatch,patch,movePatch,cancelPatch,measure,equivalent,setPatch,setPower,
    stepPatch:dt=>cables.update(dt),
    patchAnchor(id){const port=byId.get(id);return port?atSocket(port):null;},
    portPos(id){const port=byId.get(id);return port?atSocket(port):null;},
    get jumpPlugs(){return [...jumps.values()].map(w=>{board.updateWorldMatrix(true,true);return {a:w.a,b:w.b,key:signature(w.a,w.b),aWorld:w.aPlug.group.getWorldPosition(new THREE.Vector3()).toArray(),bWorld:w.bPlug.group.getWorldPosition(new THREE.Vector3()).toArray()};});},
    get patchHeld(){return !!pending;},
    get patchOrigin(){return pending?.port?.id??null;},
    get patchTarget(){return pending?.target?.id??null;},
    get patchMoving(){return !!pending?.moving;},
    hasPatch:(a,b)=>jumps.has(signature(terminal(a),terminal(b))),
    get powered(){return settings.power;},
    get settings(){return settings;},
    get solverReady(){return solvedRevision===revision;},
    get solverBackend(){return solverBackend;},
    setSolverBackend,
    snapshotCase:()=>({...snapshotPatches(),settings:structuredClone(settings)}),
    undoPatch(saved){restorePatches(saved);changed();},
    restoreCase(saved){
      restorePatches(saved);
      settings=structuredClone(saved.settings);
      if(chipHolder&&(chipHolder.active||chipHolder.installed!==settings.chip))chipHolder.setInstalled(settings.chip);
      for(const update of visuals)update();
      updateLamps();changed();
    },
    installChip(){
      if(!chipHolder||settings.power||state.psuOn||state.negOn)return false;
      chipHolder.setInstalled(true);return true;
    },
    dispose(){
      cancelPatch();
      closed=true;clearSolveTimer();
      if(warmupTimer){if(typeof cancelIdleCallback==='function')cancelIdleCallback(warmupTimer);else clearTimeout(warmupTimer);warmupTimer=0;}
      worker?.terminate();worker=null;
      cables.dispose();
    }
  };
}
