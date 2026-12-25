import * as THREE from 'three';
import {stationAngle,worldPoint} from './layout.js';
import {batchRigid} from './classroom.js';
import {applyLabMaterialStyle} from './material-quality.js';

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
    const {scene:asset}=await loader.loadAsync('game/assets/instruments/'+spec.model+'.glb');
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
        direction:station==='dmm'?new THREE.Vector3(0,0,1):o.getWorldDirection(new THREE.Vector3()),
        kind:o.userData.socketKind==='banana'?'banana':'bnc'
      };
      if(o.userData.instrumentControl){
        const visuals=[];
        o.traverse(part=>{
          if(part.isMesh&&!/底部垫圈|密封圈/.test(part.name))visuals.push(part);
        });
        if(o.userData.widthCm&&o.userData.heightCm){
          controls.set(o.userData.gameKey,{
            position:o.getWorldPosition(new THREE.Vector3()),
            width:o.userData.widthCm,height:o.userData.heightCm,visuals
          });
          return;
        }
        const geometryBounds=new THREE.Box3();
        o.traverse(part=>{
          if(!part.isMesh)return;
          part.geometry.computeBoundingBox();
          geometryBounds.union(part.geometry.boundingBox.clone().applyMatrix4(toLocal.clone().multiply(part.matrixWorld)));
        });
        const size=geometryBounds.getSize(new THREE.Vector3());
        const position=geometryBounds.getCenter(new THREE.Vector3());
        // Put the pick plane just above the face so a lying meter stays easy to press.
        position.y=station==='dmm'?geometryBounds.max.y+.02:geometryBounds.min.y-.035;
        group.localToWorld(position);
        controls.set(o.userData.gameKey,{position,width:size.x+.1,height:size.z+.1,visuals});
      }
    });
    if(station==='dmm'){
      // The glTF socket anchors sit ~1 cm below the jack surface. Lift them just
      // above the case so the probe plugs seat on the jacks instead of sinking
      // into the meter body.
      for(const socket of Object.values(sockets))socket.position.z=Math.max(socket.position.z+.12,4.26);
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

const waves={
  sine:[[0,0],[.15,-.75],[.30,-1],[.50,0],[.70,1],[.85,.75],[1,0]],
  square:[[0,.8],[0,-.8],[.5,-.8],[.5,.8],[1,.8]],
  ramp:[[0,.85],[1,-.85],[1,.85]],
  pulse:[[0,.8],[.2,.8],[.2,-.8],[.55,-.8],[.55,.8],[1,.8]]
};
export const waveforms=Object.keys(waves);

export function drawGenerator(c,state,{selected,entry,digit}){
  const ink='#9de1c9', muted='#559386';
  c.fillStyle='#101f24';c.fillRect(0,0,640,480);
  c.strokeStyle=ink;c.lineWidth=3;c.beginPath();
  const wave=waves[state.waveform]??waves.sine;
  wave.forEach(([x,y],i)=>{
    if(i)c.lineTo(56+x*58,58+y*14);
    else c.moveTo(56+x*58,58+y*14);
  });
  c.stroke();
  c.textAlign='right';c.font='20px Consolas, monospace';c.fillStyle=state.genOn?ink:muted;
  c.fillText(state.genOn?'OUTPUT':'OUTPUT OFF',596,64);
  c.textAlign='left';
  function field(x,y,w,h,label,value,unit,active,large=false){
    c.strokeStyle=active?ink:muted;c.lineWidth=2;c.strokeRect(x,y,w,h);
    c.fillStyle=active?ink:muted;c.font='18px Consolas, monospace';c.fillText(label,x+13,y+h-13);
    c.font=(large?'58':'43')+'px Consolas, monospace';c.textAlign='right';
    const right=x+w-(large?100:59),baseline=y+(large?75:63);
    c.fillText(value,right,baseline,w-(large?118:71));
    if(active&&digit!==null&&!entry){
      const parts=value.split('.');
      const characters=[...value].map((ch,i)=>ch!=='.'&&(parts[0].length-(i<parts[0].length?i+1:i))===digit?i:-1);
      const index=characters.find(i=>i>=0);
      if(index>=0){
        const a=right-c.measureText(value.slice(index)).width,b=right-c.measureText(value.slice(index+1)).width;
        c.fillRect(a,baseline+6,b-a,3);
      }
    }
    c.font='23px Consolas, monospace';c.fillText(unit,x+w-14,y+h-13);
    c.textAlign='left';
  }
  field(39,93,562,133,'FREQ',selected==='frequency'&&entry?entry:Number(state.frequency).toFixed(1),'Hz',selected==='frequency',true);
  field(39,248,274,122,'AMPL',selected==='vpp'&&entry?entry:Number(state.vpp).toFixed(3),'Vpp',selected==='vpp');
  field(327,248,274,122,'OFST','0.00','V',false);
}

export function drawScope(c,state,reading,course,fault){
  const left=30,top=38,width=474,height=386,dx=width/10,dy=height/8;
  c.fillStyle='#111e35';c.fillRect(0,0,640,480);
  c.fillStyle='#263c61';c.fillRect(516,0,124,480);c.fillRect(0,432,516,48);
  c.save();c.strokeStyle='#617095';c.lineWidth=1;c.setLineDash([1,4]);c.beginPath();
  for(let i=0;i<=10;i++){c.moveTo(left+dx*i,top);c.lineTo(left+dx*i,top+height);}
  for(let i=0;i<=8;i++){c.moveTo(left,top+dy*i);c.lineTo(left+width,top+dy*i);}
  c.stroke();c.restore();
  function text(t,x,y,color='#d0ddf6',size=19){
    c.fillStyle=color;c.font=size+'px Consolas, monospace';c.fillText(t,x,y);
  }
  function trace(channel,color){
    const values=reading?.['ch'+channel],scale=state['scale'+channel];
    if(!state['ch'+channel+'On']||!values?.length||!reading?.time?.length)return;
    const end=reading.time.at(-1);
    if(end<=0)return;
    c.save();c.beginPath();c.rect(left,top,width,height);c.clip();
    c.strokeStyle=color;c.lineWidth=2;c.beginPath();
    for(let x=0;x<=width;x++){
      let t=x/width*state.timebase*10;
      if(t>end&&course.id==='02')break;
      if(t>end)t%=end;
      const index=Math.min(values.length-1,Math.round(t/end*(values.length-1)));
      const y=top+height/2-(values[index]/scale+(state['pos'+channel]||0))*dy;
      if(x)c.lineTo(left+x,y);else c.moveTo(left,y);
    }
    c.stroke();c.restore();
  }
  trace(1,'#ffdf67');trace(2,'#62d9ff');
  text('GW INSTEK',20,25,'#a5b8d5',15);
  text(state.scopeRunning?'Auto':'STOP',376,26,state.scopeRunning?'#9ad972':'#ffc064');
  text('Measure',525,26);
  if(fault){
    c.fillStyle='#2d2735';c.fillRect(144,390,238,30);
    text('CHECK CONNECTION',164,412,'#ffaaa1');
  }
  const hz=state.ch1On&&reading?.vpp1>0?reading.frequency:null;
  let rms=null;
  if(hz&&reading.ch1?.length>1){
    const samples=reading.ch1.slice(0,-1);
    rms=Math.sqrt(samples.reduce((sum,value)=>sum+value*value,0)/samples.length);
  }
  const values=[['CH1 Vpp',state.ch1On?reading?.vpp1:null,'#ffdf67','V',3],
    ['CH2 Vpp',state.ch2On?reading?.vpp2:null,'#62d9ff','V',3],
    ['Freq',hz,'#d0ddf6','Hz',1],['Period',hz?1e6/hz:null,'#d0ddf6','µs',1],['CH1 RMS',rms,'#ffdf67','V',3]];
  values.forEach(([label,value,color,unit,digits],i)=>{
    const y=40+70*i;
    c.strokeStyle='#45618c';c.strokeRect(520,y,116,66);
    text(label,529,y+23,color,16);
    text(value==null?'—':value.toFixed(digits)+unit,529,y+52,color,16);
  });
  text('1 '+state.scale1+'V',15,458,'#ffdf67');
  text('2 '+state.scale2+'V',172,458,'#62d9ff');
  text('M '+(state.timebase*1000)+'ms',326,458);
}
