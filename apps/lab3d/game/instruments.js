import * as THREE from 'three';
import {stationAngle,worldPoint} from './layout.js';
import {batchRigid} from './classroom.js';
import {applyLabMaterialStyle} from './material-quality.js';
import {generatorReadout,generatorShape,generatorWaveforms} from './generator-panel.js';
import {scopeDisplay} from './scope-panel.js';
import {drawScopeDisplay} from './scope-screen.js';

// Model coordinates are metre-scale Blender geometry with the origin at the front of the case.
const models={
  scope:{model:'GDS-1102A-U',front:[28,13.57,0],width:31,height:14.2,depth:11.5,rise:8},
  gen:{model:'AFG-2005',front:[-3,9.8,0],width:26.6,height:10.7,depth:28.2,rise:9},
  dmm:{model:'VICTOR-VC9806+',front:[33,-17.6,0],center:[33,-17.6,4.8],width:13.3,height:8.6,depth:19.5,faceWidth:13.3,faceHeight:19.5,rise:1.5}
};

export function instrumentFace(station){
  const spec=models[station];
  return {center:spec.center??[spec.front[0],spec.front[1],spec.height/2],width:spec.faceWidth??spec.width,
    height:spec.faceHeight??spec.height,angle:0,rise:spec.rise};
}

export async function loadInstruments(loader){
  return Object.fromEntries(await Promise.all(Object.entries(models).map(async ([station,spec])=>{
    const {scene:asset}=await loader.loadAsync('game/assets/instruments/'+spec.model+'.glb?v=ui-29');
    const group=new THREE.Group();
    group.name=spec.model;
    group.userData.station=station;
    group.position.fromArray(worldPoint(station,spec.front));
    group.rotation.z=stationAngle(station);
    // Handheld meters lie face-up on the bench; the benchtop instruments stand upright.
    asset.rotation.x=Math.PI/2;
    asset.scale.setScalar(100);
    group.add(asset);
    asset.traverse(o=>{if(o.isMesh)o.userData.instrumentVisual=true;});

    // Pick the cabinet by its coarse envelope. The face controls have separate pick surfaces.
    // The handheld meter lies flat and is only ~4.3 cm thick; its original upright
    // envelope would sit 4 cm above the keys and swallow every control click.
    const pickHeight=station==='dmm'?4.35:spec.height;
    const pick=new THREE.Mesh(new THREE.BoxGeometry(spec.width,spec.depth,pickHeight),
      new THREE.MeshBasicMaterial({visible:false}));
    pick.name=spec.model+' housing pick';
    pick.userData.pickOnly=true;
    pick.position.set(0,station==='dmm'?0:spec.depth/2,station==='dmm'?pickHeight/2:spec.height/2);
    group.add(pick);
    group.updateMatrixWorld(true);

    // The handheld meter's glTF keeps each control mesh at the same local
    // coordinates as its anchor instead of relative to it. That doubled the
    // offset and left the keys and dial floating beside the body.
    if(station==='dmm'){
      asset.traverse(o=>{
        if(!o.userData.instrumentControl)return;
        for(const child of o.children)child.position.sub(o.position);
      });
      asset.updateMatrixWorld(true);
    }

    let lcd;
    const controls=new Map(),sockets={};
    const direction=new THREE.Vector3(0,-1,0).applyAxisAngle(new THREE.Vector3(0,0,1),group.rotation.z);
    const toLocal=group.matrixWorld.clone().invert();
    asset.traverse(o=>{
      if(o.userData.lcd)lcd={
        position:o.getWorldPosition(new THREE.Vector3()),
        width:o.userData.widthCm,height:o.userData.heightCm
      };
      if(o.userData.socketKey)sockets[o.userData.socketKey]={
        position:o.getWorldPosition(new THREE.Vector3()),
        direction:station==='dmm'?new THREE.Vector3(0,0,1):direction.clone(),
        label:o.userData.socketLabel,
        kind:o.userData.socketKind==='banana'?'banana':'bnc'
      };
      if(o.userData.instrumentControl){
        const visuals=[];
        o.traverse(part=>{
          if(part.isMesh&&!/底部垫圈|密封圈/.test(part.name))visuals.push(part);
        });
        const {pressAxis,pressDepthCm}=o.userData;
        const meterButton=station==='dmm'&&o.userData.gameKey!=='dmmMode';
        const motion=pressAxis&&pressDepthCm
          ? {parts:[o],axis:new THREE.Vector3().fromArray(pressAxis).transformDirection(o.matrixWorld),depth:pressDepthCm}
          : meterButton?{parts:visuals,axis:new THREE.Vector3(0,0,-1),depth:.11}:null;
        if(o.userData.widthCm&&o.userData.heightCm){
          const position=o.getWorldPosition(new THREE.Vector3());
          if(meterButton)position.z=new THREE.Box3().setFromObject(visuals[0]).max.z+.025;
          controls.set(o.userData.gameKey,{
            position,width:o.userData.widthCm,height:o.userData.heightCm,visuals,motion
          });
          return;
        }
        const geometryBounds=new THREE.Box3();
        const partToGroup=new THREE.Matrix4();
        for(const part of visuals){
          part.geometry.computeBoundingBox();
          geometryBounds.union(part.geometry.boundingBox.clone().applyMatrix4(partToGroup.multiplyMatrices(toLocal,part.matrixWorld)));
        }
        const size=geometryBounds.getSize(new THREE.Vector3());
        const position=geometryBounds.getCenter(new THREE.Vector3());
        // Keep the picking surface at the cap's unpressed position.
        position.y=geometryBounds.min.y-.035;
        group.localToWorld(position);
        controls.set(o.userData.gameKey,{position,width:size.x,height:size.z,visuals,motion});
      }
    });
    if(station==='dmm'){
      const rims=new Map();
      asset.traverse(o=>{
        const match=o.name.match(/^插孔_(.+)_[红黑]_外圈$/);
        if(o.isMesh&&match)rims.set(match[1],new THREE.Box3().setFromObject(o));
      });
      for(const socket of Object.values(sockets)){
        const rim=rims.get(socket.label);
        if(!rim)continue;
        socket.position.z=rim.max.z;
        socket.width=rim.max.x-rim.min.x;
        socket.height=rim.max.y-rim.min.y;
      }
      // Use the real glass envelope for the live LCD so it sits exactly in the
      // bezel instead of inheriting the anchor's slightly offset origin.
      let glass=null;
      asset.traverse(o=>{if(!glass&&o.isMesh&&/LCD_玻璃/.test(o.name))glass=o;});
      if(glass){
        const box=new THREE.Box3().setFromObject(glass);
        const center=box.getCenter(new THREE.Vector3()),size=box.getSize(new THREE.Vector3());
        lcd={position:center.setZ(box.max.z+.045),width:size.x,height:size.y};
      }
    }
    const expectedSockets=station==='scope'?2:station==='dmm'?4:1;
    if(!lcd || !controls.size || Object.keys(sockets).length!==expectedSockets){
      throw new Error(spec.model+' 模型缺少屏幕、操作控件或接线口。');
    }
    // Merge only the static decorative shell by material. Every interactive
    // control, socket anchor, LCD and any node with a gameKey stays independent.
    const keepRoots=new Set();
    asset.traverse(o=>{
      if(o.userData.instrumentControl||o.userData.socketKey||o.userData.lcd||o.userData.gameKey)keepRoots.add(o);
    });
    const preserve=node=>{
      for(let n=node;n&&n!==group;n=n.parent)if(keepRoots.has(n))return true;
      return false;
    };
    applyLabMaterialStyle(group,'instrument',keepRoots);
    batchRigid(group,preserve);
    group.traverse(o=>{
      if(o.isMesh&&!o.userData.pickOnly&&o.userData.instrumentVisual===undefined)o.userData.instrumentVisual=true;
    });
    return [station,{group,lcd,controls,sockets}];
  })));
}

export const waveforms=generatorWaveforms;

export function drawGenerator(c,state,panel){
  const {selected,entry,digit,shift,fields,source,load,on}=panel?.fields?panel:generatorReadout(state,panel);
  const ink='#9de1c9', muted='#559386';
  c.fillStyle='#101f24';c.fillRect(0,0,640,480);
  c.strokeStyle=ink;c.lineWidth=3;c.beginPath();
  const {timing}=source;
  const phases=timing
    ?[0,timing.delay,timing.delay+timing.rise,timing.delay+timing.rise+timing.hold,
      timing.delay+timing.rise+timing.hold+timing.fall,1]
    :Array.from({length:33},(_,i)=>i/32);
  phases.forEach((phase,i)=>{
    const x=56+phase*58,y=58-generatorShape(source,phase)*14;
    if(i)c.lineTo(x,y);
    else c.moveTo(x,y);
  });
  c.stroke();
  c.textAlign='right';c.font='20px Consolas, monospace';c.fillStyle=on?ink:muted;
  c.fillText(on?'OUTPUT':'OUTPUT OFF',596,64);
  c.textAlign='left';
  c.fillStyle=ink;c.fillText(load,141,64);
  if(shift)c.fillText('SHIFT',265,64);
  function field(x,y,w,h,label,key,large=false){
    const active=selected===key;
    const {value:committed,unit}=fields[key];
    const value=active&&entry?entry:committed;
    c.strokeStyle=active?ink:muted;c.lineWidth=2;c.strokeRect(x,y,w,h);
    c.fillStyle=active?ink:muted;c.font='18px Consolas, monospace';c.fillText(label,x+13,y+h-13);
    c.font=(large?'58':'43')+'px Consolas, monospace';c.textAlign='right';
    const right=x+w-14,baseline=y+(large?75:63),maxWidth=w-28;
    c.fillText(value,right,baseline,maxWidth);
    if(active&&digit!==null&&!entry){
      const integer=value.split('.')[0].length;
      const index=digit>=0?integer-digit-1:integer-digit;
      if(/[0-9]/.test(value[index]??'')){
        const ratio=Math.min(1,maxWidth/c.measureText(value).width);
        const a=right-ratio*c.measureText(value.slice(index)).width;
        const b=right-ratio*c.measureText(value.slice(index+1)).width;
        c.fillRect(a,baseline+6,b-a,3);
      }
    }
    c.font='23px Consolas, monospace';c.fillText(unit,x+w-14,y+h-13);
    c.textAlign='left';
  }
  field(39,93,562,133,'FREQ','frequency',true);
  field(39,248,274,122,'AMPL','vpp');
  field(327,248,274,122,'OFST','genOffset');
  if(fields.genDuty.value!=='—'){
    const active=selected==='genDuty';
    const value=active&&entry?entry:fields.genDuty.value;
    c.fillStyle=active?ink:muted;c.font='22px Consolas, monospace';
    c.fillText(`DUTY  ${value} %`,52,417);
    if(active&&digit!==null&&!entry){
      const integer=value.split('.')[0].length;
      const index=digit>=0?integer-digit-1:integer-digit;
      c.fillRect(52+c.measureText('DUTY  '+value.slice(0,index)).width,423,c.measureText('0').width,3);
    }
  }
}

export function drawScope(c,state,reading,course,fault,view=scopeDisplay(state,reading,fault)){
  drawScopeDisplay(c,view);
}
