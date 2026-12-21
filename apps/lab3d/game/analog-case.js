import * as THREE from 'three';
import {analogCaseData} from './analog-case-data.js';
import {analogNetwork} from './analog-network.js';
import {emptyReading} from './real-case-circuit.js';
import {addCaseComponents} from './case-components.js';
import {createChipHolder} from './chip-holder.js';

const path='game/assets/analog-v2/';
const colors=[0xd4544e,0xe1a747,0x4e91b1,0x39826a,0x7e6caf];
let assetPromise;
async function json(url){
  const response=await fetch(url);
  if(!response.ok)throw new Error('无法读取 '+url+'（'+response.status+'）');
  return response.json();
}

export async function loadAnalogCase({loader,root,course,state,notify,redraw,onReading}){
  assetPromise??=Promise.all([json(path+'geometry.json'),loader.loadAsync(path+'trainer.glb')])
    .catch(error=>{assetPromise=null;throw error;});
  const [[geometry,source],kit]=await Promise.all([assetPromise,json('game/assets/real-case/kits/'+course.id+'.json')]);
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
  if(course.id==='08'){
    const {scene:chip}=await loader.loadAsync(kit.chip.asset);
    const seat=geometry.sockets.find(socket=>socket.u===497&&socket.v===609);
    chipHolder=createChipHolder({board,chip,box,installedPosition:new THREE.Vector3(seat.x,.05635,seat.z),
      rotation:0,socketName:'第二组 8P',powered:()=>settings.power||state.psuOn||state.negOn,
      notify,redraw,changed(message){settings.chip=chipHolder.installed;changed(message);}});
  }
  const materials=colors.map(color=>new THREE.MeshStandardMaterial({color,roughness:.61}));
  const jumps=new Map();
  let nextColor=0,pending=null;
  const signature=(a,b)=>[a,b].sort().join('/');
  const cursor=new THREE.Mesh(new THREE.TorusGeometry(.24,.032,8,24),new THREE.MeshBasicMaterial({color:0xffd880}));
  cursor.visible=false;
  board.add(cursor);
  function cancelPatch(){
    if(!pending)return false;
    pending=null;cursor.visible=false;redraw?.();return true;
  }
  function changePatch(a,b,connected){
    const key=signature(a,b),existing=jumps.get(key);
    if(!!existing===connected)return;
    if(existing){
      existing.mesh.removeFromParent();
      existing.mesh.traverse(item=>item.geometry?.dispose());
      jumps.delete(key);
      return;
    }
    const p=byId.get(a).pos,q=byId.get(b).pos;
    const lift=THREE.MathUtils.clamp(p.distanceTo(q)*.13,.6,5);
    const center=p.clone().lerp(q,.5);center.z=Math.max(p.z,q.z)+lift;
    const raised=v=>v.clone().add(new THREE.Vector3(0,0,.45));
    const cable=new THREE.CatmullRomCurve3([p,raised(p),center,raised(q),q]);
    const material=materials[nextColor++%materials.length];
    const mesh=new THREE.Group();
    mesh.add(new THREE.Mesh(new THREE.TubeGeometry(cable,32,.064,6),material));
    for(const [point,id] of [[p,a],[q,b]]){
      const radius=byId.get(id).style==='jack'?.104:.074;
      const plug=new THREE.Mesh(new THREE.CylinderGeometry(radius,radius,.27,10),material);
      plug.rotation.x=Math.PI/2;
      plug.position.copy(point);
      plug.position.z+=.11;
      mesh.add(plug);
    }
    mesh.name=byId.get(a).label+' → '+byId.get(b).label;
    board.add(mesh);jumps.set(key,{a,b,mesh});
  }
  const direction=new THREE.Vector3();
  const terminal=panel.terminal;
  function closest(ray){
    let best=null,distance=.43;
    for(const port of targets){
      if(direction.copy(port.pos).sub(ray.origin).dot(ray.direction)<=0)continue;
      const d=ray.distanceToPoint(port.pos);
      if(d<distance){distance=d;best=port;}
    }
    return best;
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
  function patch(ray){
    const target=closest(ray);if(!target)return false;
    if(!pending){
      pending=target;cursor.position.copy(target.pos);cursor.position.z+=.1;cursor.visible=true;
      notify('跳线已拿起 · '+target.label+' · 点击另一接点');redraw?.();return true;
    }
    const first=pending;cancelPatch();
    if(first===target)return true;
    return setPatch(first.id,target.id,!jumps.has(signature(first.id,target.id)));
  }
  function describePort(ray){
    const target=closest(ray);if(!target)return null;
    if(!pending)return target.label+' · 点击拿起跳线';
    if(pending===target)return '点击放下跳线';
    return pending.label+' → '+target.label+(jumps.has(signature(pending.id,target.id))?' · 点击拔出':' · 点击接入');
  }
  const visuals=[];
  for(const spec of geometry.controls){
    const id=spec.id, obj=box.getObjectByName(spec.node), position=obj?.position.clone(), rotation=obj?.rotation.clone();
    const mesh=new THREE.Mesh(new THREE.PlaneGeometry(spec.width*100,spec.height*100),
      new THREE.MeshBasicMaterial({color:0xffe5a4,transparent:true,opacity:0,visible:false,side:THREE.DoubleSide,depthWrite:false}));
    mesh.position.copy(world(spec));mesh.position.z+=.055;
    mesh.userData.deviceKey='case:'+id;
    board.add(mesh);
    const isDial=spec.kind==='dial';
    const key={POWER:'power','CE.BIAS':'bias','CE.BIAS2':'bias2','POT2':'feedback',
      'DIFF.ZERO':'balance','DIFF.TAIL':'tail','DC.1':'dc1','DC.2':'dc2',
      'CE.FEEDBACK':'ceFeedback','OTL.BOOT':'otlBootstrap','SW.FREE':'freeSwitch'}[id];
    const read=()=>key?(settings[key]??(isDial?.5:false)):settings.rotary[id];
    function view(){
      if(!obj)return;
      const value=read();
      obj.position.copy(position);obj.rotation.copy(rotation);
      if(isDial)obj.rotation.y+=(key?.startsWith('dc')?value/10:value-(key==='balance'?0:.5))*-4.6;
      else if(spec.kind==='rocker')obj.rotation.x=value?.10:0;
      else obj.position.x+=(value===true||value==='current')?-.0025:0;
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
    controls.push({key:'case:'+id,mesh,top:true,label,kind:isDial?'dial':'button',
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
  function send(){
    if(busy||!queued||closed)return;
    if(!worker){
      worker=new Worker(new URL('./real-case-solver.js?v=analog-v2',import.meta.url));
      worker.onmessage=({data})=>{
        if(closed)return;
        busy=false;
        if(data.generation===revision){
          solvedRevision=data.generation;
          Object.assign(reading,data.reading);onReading?.();redraw?.();
        }
        send();
      };
      worker.onerror=error=>{
        busy=false;queued=null;solvedRevision=revision;worker.terminate();worker=null;
        reading.fault='无法启动电路计算：'+error.message;notify(reading.fault);
      };
    }
    busy=true;worker.postMessage(queued);queued=null;
  }
  function measure(){
    const key=JSON.stringify([state.leads,state.genOn,state.vpp,state.frequency,state.waveform,
      state.psuOn,state.voltage,state.negOn,state.negativeVoltage,state.dmmMode,state.realCaseRevision]);
    if(key===measurementKey)return reading;
    measurementKey=key;
    const net=analogNetwork(panel,kit,state,[...jumps.values()].map(({a,b})=>[a,b]),settings);
    reading=net.reading;
    revision++;
    const measured=['ch1','ch2','meter'].some(id=>net.lead[id+'Tip']&&net.lead[id+'Gnd'])||
      net.lead.dmmRed&&net.lead.dmmBlack;
    if(!measured||reading.fault){queued=null;solvedRevision=revision;}
    else{queued={generation:revision,net};send();}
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
  const surface=box.position.z+geometry.deckHeight*100;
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
    terminal,describePort,patch,cancelPatch,measure,equivalent,setPatch,setPower,
    hasPatch:(a,b)=>jumps.has(signature(terminal(a),terminal(b))),
    get powered(){return settings.power;},
    get settings(){return settings;},
    get solverReady(){return solvedRevision===revision;},
    snapshotCase:()=>({patches:[...jumps.values()].map(({a,b})=>[a,b]),settings:structuredClone(settings)}),
    restoreCase(saved){
      cancelPatch();
      const keep=new Set(saved.patches.map(([a,b])=>signature(a,b)));
      for(const [key,{a,b}] of jumps)if(!keep.has(key))changePatch(a,b,false);
      for(const [a,b] of saved.patches)changePatch(a,b,true);
      settings=structuredClone(saved.settings);
      if(chipHolder&&chipHolder.installed!==settings.chip)chipHolder.setInstalled(settings.chip);
      for(const update of visuals)update();
      updateLamps();changed();
    },
    installChip(){
      if(!chipHolder||settings.power||state.psuOn||state.negOn)return false;
      chipHolder.setInstalled(true);return true;
    },
    dispose(){
      closed=true;worker?.terminate();
      for(const material of materials)material.dispose();
    }
  };
}
