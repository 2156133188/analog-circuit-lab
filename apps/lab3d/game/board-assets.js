import * as THREE from 'three';
import {batchRigid,place} from './classroom.js';
import {controlPicker,controlVisuals} from './devices.js';

const ports={
  '01':{SIG:'in',COM:'gnd',A:'A',B:'B','1':'1','2':'2','3':'3'},
  '02':{VCC:'vcc',GND:'gnd',S:'in',Ui:'ui',B:'b',C:'c',E:'e',Uo:'out',EF:'ef'},
  '05':{VCC:'vcc',VEE:'vee',GND:'gnd',A:'in1',B:'in2'},
  '08':{VCC:'vcc',VEE:'vee',GND:'gnd',Ui1:'in1',Ui2:'in2',INV:'inv',NON:'non',OUT:'out'},
  '09':{VCC:'vcc',GND:'gnd',A:'netout',B:'netin',C:'out'}
};

export function boardNode(id,node){return ports[id][node]??(node==="GND"?"gnd":node);}

function contact(item,id,ref) {
  const name=ref.replace(/^(J|TP)\./,'');
  return {id,slot:item.uuid,pos:item.getWorldPosition(new THREE.Vector3()),label:name};
}

export async function loadBoard({loader,root,course,caseModel,state,notify}) {
  const file='game/assets/boards/BOARD_'+course.id+'.glb?v=reconnect1';
  const {scene:asset}=await loader.loadAsync(file);
  const board=new THREE.Group();
  board.name='教材实训板 '+course.id;
  board.userData.station='board';
  board.position.set(-7.2,-15,.24);
  root.add(board);
  asset.rotation.x=Math.PI/2;
  asset.scale.setScalar(course.id==='05'?184:course.id==='01'?140:155);
  const sharedGeometries=new Set(),sharedMaterials=new Set();
  if(course.id==='05'){
    const shell=caseModel.clone(true);
    shell.name='原实验箱外壳';
    shell.position.set(3.48,8.56,0);
    shell.scale.set(.696,.69,.83);
    shell.traverse(o=>{
      if(o.isMesh){sharedGeometries.add(o.geometry);sharedMaterials.add(o.material);}
    });
    board.add(shell);
    asset.position.z=3.52;
  }
  board.add(asset);
  board.updateWorldMatrix(true,true);

  const targets=[], controls=[], adjustable=new Map(), patchTargets=[];
  asset.traverse(node=>{
    const data=node.userData;
    if(['knob','toggle','removable_link','removable_resistor','slide'].includes(data.component_type)){
      adjustable.set(data.ref,node);
    }
    if(!data.node)return;
    const {component_type:kind,ref}=node.parent.userData;
    if(!['jack','jack2','bnc','loop','pair'].includes(kind)||!ref)return;
    const id=boardNode(course.id,data.node);
    const target=contact(node,id,ref);
    if((course.id==='08'&&kind==='jack2')||(course.id==='05'&&['in1','in2'].includes(id)))patchTargets.push(target);
    targets.push(target);
  });
  if(!targets.length)throw new Error('实验板接点缺失');

  function control(ref,key,label,fn,kind='button',materials){
    const item=adjustable.get(ref);
    if(!item)return;
    const bounds=new THREE.Box3().setFromObject(item);
    const center=bounds.getCenter(new THREE.Vector3());
    const size=bounds.getSize(new THREE.Vector3());
    const mesh=controlPicker(Math.max(.7,size.x+.35),Math.max(.7,size.y+.35));
    mesh.position.set(center.x,center.y,bounds.max.z+.08);
    mesh.userData.deviceKey=key;
    root.add(mesh);
    const visuals=controlVisuals(materials?movableParts(item,materials):[item]);
    controls.push({key,label,kind,mesh,visuals,execute:(direction)=>{fn(item,direction);notify(label());}});
  }
  function movableParts(rootObj,materialNames){
    const wanted=new Set(materialNames),parts=[];
    rootObj.traverse(n=>{if(n.isMesh&&wanted.has(n.material?.name))parts.push(n);});
    return parts.length?parts:[rootObj];
  }
  function rotateParts(rootObj,angle,materialNames){
    for(const part of movableParts(rootObj,materialNames))part.rotation.y=angle;
  }
  const RP_MOVABLE=['ABS','housing','ivory'];
  const K_MOVABLE=['ABS'];
  const K8_MOVABLE=['black','housing'];
  if(course.id==='02'){
    control('RP1','bias',()=> 'RP1  '+Math.round(state.bias/1000)+' kΩ',(knob,dir)=>{
      state.bias=THREE.MathUtils.clamp(state.bias+dir*2500,0,100000);
      rotateParts(knob,2.35-state.bias/100000*4.7,RP_MOVABLE);
    },'dial',RP_MOVABLE);
    control('RL','loadResistor',()=>state.load===1e9?'RL 已拔出（空载）':'RL '+state.load/1000+' kΩ',(part)=>{
      state.load=state.load===2400?5100:state.load===5100?1e9:2400;
      part.visible=state.load===2400;
      if(alternate)alternate.visible=state.load===5100;
    });
  }
  let alternate=null;
  if(course.id==='02'){
    const load=adjustable.get('RL');
    let spare;
    asset.traverse(n=>{if(n.userData.ref==='RL.备')spare=n;});
    if(spare&&load){
      alternate=spare.clone(true);
      alternate.position.copy(load.position);
      alternate.scale.set(.762,1,1);
      alternate.visible=false;
      load.parent.add(alternate);
      adjustable.set('alternate',alternate);
      controls.find(item=>item.key==='loadResistor').visuals.push(...controlVisuals([alternate]));
    }
  }
  if(course.id==='05'){
    control('K','tail',()=>state.tail==='current'?'K · 恒流支路':'K · 尾电阻支路',(lever)=>{
      state.tail=state.tail==='current'?'resistor':'current';
      rotateParts(lever,state.tail==='current'?-.45:0,K_MOVABLE);
    },'button',K_MOVABLE);
    control('RP','zero',()=> 'RP 调零 '+Math.round(state.balance*100)+'%',(knob,dir)=>{
      state.balance=THREE.MathUtils.clamp(state.balance+dir*.05,-1,1);
      rotateParts(knob,-state.balance*2.3,RP_MOVABLE);
    },'dial',RP_MOVABLE);
  }
  if(course.id==='09'){
    control('LK1','loop',()=>state.loop?'A–B 已短接':'A–B 已断开',(bridge)=>{
      state.loop=!state.loop;
      bridge.visible=state.loop;
    });
    control('RP','feedback',()=> 'RP 反馈 '+Math.round(state.feedback*100)+'%',(knob,dir)=>{
      state.feedback=THREE.MathUtils.clamp(state.feedback+dir*.05,0,1);
      rotateParts(knob,2.3-4.6*state.feedback,RP_MOVABLE);
    },'dial',RP_MOVABLE);
  }
  if(course.id==='08'){
    for(const key of ['K1','K2']){
      control(key,key,()=>key+(state[key]?' 闭合':' 断开'),(part)=>{
        state[key]=!state[key];
        rotateParts(part,state[key]?.04:0,K8_MOVABLE);
      },'button',K8_MOVABLE);
    }
  }
  // Batch only the fixed board. Interaction targets retain their measured coordinates.
  const moving=new Set(adjustable.values());
  batchRigid(asset,node=>{
    for(let part=node;part;part=part.parent)if(moving.has(part))return true;
    return false;
  });
  // A small patch lead starts and ends on physical sockets on the op-amp board.
  const components=[];
  asset.traverse(node=>{
    if(node.userData.component_type&&node.userData.terminals)components.push({...node.userData});
  });
  let pending=null;
  const patchMaterial=patchTargets.length?new THREE.MeshStandardMaterial({color:0xd8a34e,roughness:.65}):null;
  const wires=new Map();
  function patch(ray) {
    const target=patchTargets.reduce((best,t)=>{
      const d=ray.distanceToPoint(t.pos);
      return d<(best?.d??.43)?{t,d}:best;
    },null)?.t;
    if(!target)return false;
    if(!pending){pending=target;notify('已拿起跳线，点击另一个小插孔');return true;}
    const first=pending;pending=null;
    if(first===target){notify('已放下跳线');return true;}
    const key=[first.slot,target.slot].sort().join('/');
    const existing=wires.get(key);
    if(existing){
      existing.removeFromParent();existing.geometry.dispose();wires.delete(key);
      delete state.patches[key];notify('已拔出跳线');return true;
    }
    const a=first.pos,b=target.pos;
    const middle=a.clone().lerp(b,.5);middle.z+=Math.min(2,a.distanceTo(b)*.32)+.65;
    const curve=new THREE.CatmullRomCurve3([a,a.clone().add(new THREE.Vector3(0,0,.55)),middle,b.clone().add(new THREE.Vector3(0,0,.55)),b]);
    const wire=new THREE.Mesh(new THREE.TubeGeometry(curve,24,.065,7,false),patchMaterial);
    root.add(wire);wires.set(key,wire);state.patches[key]=[first.id,target.id];
    notify(first.label+' → '+target.label);
    return true;
  }
  return {targets,controls,sockets:{},update(){},components,board,sharedGeometries,sharedMaterials,patch,dispose(){patchMaterial?.dispose();}};
}

export async function loadAcMeter({loader,root,state,course,notify,controls,sockets}){
  let update=()=>{};
  if(course.meter){
    const gltf=await loader.loadAsync('game/assets/classroom/INS_AC_MILLIVOLT.glb');
    const instrument=place(gltf.scene,[-.205,-.648,.784],-12,0,'millivolt');
    root.add(instrument);instrument.updateWorldMatrix(true,true);
    const roles={};
    const wanted=['ins_ac_millivolt.control.needle','ins_ac_millivolt.knob.range','ins_ac_millivolt.port.ac_in'];
    for(const [i,n] of gltf.parser.json.nodes.entries()){
      if(wanted.includes(n.name)||n.name==='ins_ac_millivolt.panel.face')roles[n.name]=await gltf.parser.getDependency('node',i);
    }
    const [needle,knob,socket]=wanted.map(name=>roles[name]);
    // Merge the ~200 static decorative meshes of the AC millivoltmeter by
    // material, keeping the animated needle, range knob, socket anchor and
    // panel face (and their subtrees) independent.
    const keepRoots=new Set(Object.values(roles));
    batchRigid(instrument,node=>{
      for(let n=node;n&&n!==instrument;n=n.parent)if(keepRoots.has(n))return true;
      return false;
    });
    instrument.updateMatrixWorld(true);
    const direction=new THREE.Vector3(0,-1,0).applyAxisAngle(new THREE.Vector3(0,0,1),instrument.rotation.z);
    sockets.meter={position:socket.getWorldPosition(new THREE.Vector3()),direction};
    update.face={
      center:roles['ins_ac_millivolt.panel.face'].getWorldPosition(new THREE.Vector3()),
      width:23.4,height:15.8,heading:instrument.rotation.z,rise:1.3
    };
    const ranges=[.001,.003,.01,.03,.1,.3,1,3,10];
    const mesh=controlPicker(3.2,3.2);
    mesh.position.copy(knob.getWorldPosition(new THREE.Vector3())).addScaledVector(direction,1.3);
    mesh.rotation.set(Math.PI/2,0,instrument.rotation.z,'ZYX');
    mesh.userData.deviceKey='meterRange';
    root.add(mesh);
    const label=()=> '交流毫伏表 · '+ranges[state.meterRange]+' V 档';
    controls.push({key:'meterRange',label,kind:'dial',mesh,visuals:controlVisuals([knob]),execute:dir=>{
      state.meterRange=THREE.MathUtils.clamp(state.meterRange+dir,0,8);notify(label());
    }});
    const face=update.face;
    update=result=>{
      needle.rotation.z=THREE.MathUtils.degToRad(57-114*Math.min(1,(result.meter??0)/ranges[state.meterRange]));
      knob.rotation.z=THREE.MathUtils.degToRad(-knob.userData.state_angles_deg[state.meterRange]);
    };
    update.face=face;
  }
  return update;
}
