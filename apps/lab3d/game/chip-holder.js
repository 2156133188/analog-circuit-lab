import * as THREE from 'three';

export function createChipHolder({board,chip,box,surface,installedPosition,rotation,powered,changed,notify,redraw,
  socketName='UQ'}){
  const bounds=new THREE.Box3().setFromObject(box);
  const center=bounds.getCenter(new THREE.Vector3());
  const deskHeight=surface??bounds.max.z;
  const home=new THREE.Vector3(bounds.min.x-4.8,center.y,deskHeight+1.3);
  const seat=box.localToWorld(installedPosition.clone());
  const loose=new THREE.Group();
  loose.name='µA741 · DIP-8';
  loose.add(chip);
  chip.position.set(0,0,0);
  chip.rotation.set(Math.PI/2,0,0);
  chip.scale.setScalar(100);
  const chipBottom=new THREE.Box3().setFromObject(loose,true).min.z;
  board.add(loose);

  const station=new THREE.Group();
  station.name='芯片架与防静电夹具';station.position.copy(home);
  const trayTop=-.91,padHeight=.27,padX=1.85,padY=.15;
  const parkedPos=home.clone().add(new THREE.Vector3(1.55,1.8,trayTop-.03));
  const holder=new THREE.Group();
  holder.name='DIP-8 芯片夹具';holder.position.copy(parkedPos);
  board.add(station,holder);
  const base=new THREE.MeshStandardMaterial({color:0x303939,roughness:.74});
  const grip=new THREE.MeshStandardMaterial({color:0x28546c,roughness:.56});
  const metal=new THREE.MeshStandardMaterial({color:0xa9b7bd,metalness:.79,roughness:.34});
  function piece(parent,material,w,d,h,x,y,z){
    const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,d,h),material);
    mesh.position.set(x,y,z);parent.add(mesh);return mesh;
  }
  piece(station,base,8.1,4.4,.38,0,.7,-1.1);
  piece(station,grip,2.9,1.9,padHeight,padX,padY,trayTop+padHeight/2);
  for(const side of [-1,1]){
    piece(station,base,7.6,.22,.27,0,.7+side*2.01,-.8);
    const jaw=piece(holder,metal,5.25,.19,.26,-2.65,side*.6,.16);
    jaw.rotation.z=side*-.1;
    piece(holder,grip,3.6,.26,.43,-3.48,side*.55,.245);
  }
  piece(holder,metal,.63,1.45,.32,-5.18,0,.26);

  const ring=new THREE.Mesh(new THREE.RingGeometry(.75,.92,32),
    new THREE.MeshBasicMaterial({color:0x8ceccb,side:THREE.DoubleSide,transparent:true,opacity:.85,depthWrite:false}));
  ring.name='芯片落座确认';ring.position.copy(seat).add(new THREE.Vector3(0,0,.22));ring.visible=false;board.add(ring);
  const raycaster=new THREE.Raycaster(), plane=new THREE.Plane(new THREE.Vector3(0,0,1),-7.4);
  const point=new THREE.Vector3(),delta=new THREE.Vector3();
  const pocket=home.clone().add(new THREE.Vector3(padX,padY,trayTop+padHeight-chipBottom));
  const find=(ray,group)=>{
    raycaster.ray.copy(ray);
    return raycaster.intersectObject(group,true).length>0;
  };
  const near=(ray,target,radius)=>delta.copy(target).sub(ray.origin).dot(ray.direction)>0&&ray.distanceToPoint(target)<radius;
  let phase='parked',installed=false,animation=null;
  function setPose(){
    if(installed){
      loose.position.copy(seat);
      loose.rotation.z=rotation;
    }else{
      loose.position.copy(phase==='chip'?holder.position:pocket);
      loose.rotation.z=rotation;
    }
  }
  setPose();
  function change(next,message){
    phase=next;ring.visible=false;setPose();
    if(phase==='parked'){
      // Scene picking can run before the next render updates these matrices.
      holder.updateWorldMatrix(true,true);
      loose.updateWorldMatrix(true,true);
    }
    changed(message);
  }
  function describe(ray){
    if(animation)return animation.kind==='extract'?'正在拔出 µA741 · Esc 取消':'正在安装 µA741 · Esc 取消';
    if(phase==='parked'&&(find(ray,holder)||find(ray,station)))return '芯片架 · 点击拿起夹具';
    if(phase==='tool'&&near(ray,pocket,1.1))return 'µA741 · 点击夹取芯片';
    if(phase==='chip')return near(ray,seat,1.05)?socketName+' · 点击安装 µA741':'移动夹具到 '+socketName+' · 缺口会自动对齐';
    if(phase==='extract')return near(ray,seat,1.05)?socketName+' · 点击拔出 µA741':'点击芯片架归位或移到 '+socketName+' · Esc 放回';
    if(phase==='return')return '点击桌面上的芯片架归位 · Esc 放回';
    if(phase==='tool')return '移到芯片上点击夹取 · Esc 放回';
    return '';
  }
  function press(ray){
    if(animation)return true;
    if(phase==='parked'){
      if(!find(ray,holder)&&!find(ray,station))return false;
      holder.position.copy(home);
      change(installed?'extract':'tool',installed?'夹具已拿起 · 点击 '+socketName+' 可拔出芯片':'夹具已拿起 · 点击架上 µA741');
      return true;
    }
    if(phase==='tool'&&near(ray,pocket,1.1)){
      holder.position.copy(pocket);
      change('chip','夹住 µA741 · 移到 '+socketName+' 插座，缺口将自动对齐');return true;
    }
    if((phase==='tool'||phase==='return'||phase==='extract')&&find(ray,station))return cancel();
    if(phase==='extract'&&near(ray,seat,1.05)){
      if(powered()){notify('先按 Esc 放回夹具，关掉实验箱及外置电源后再拔芯片');return true;}
      holder.position.copy(seat);
      animation={kind:'extract',elapsed:0};
      redraw();return true;
    }
    if(phase==='chip'&&near(ray,pocket,1.1)){
      change('return','芯片已放回架上 · 点击底座放下夹具');return true;
    }
    if(phase==='chip'&&near(ray,seat,1.05)){
      if(powered()){notify('先按 Esc 放回夹具，关掉实验箱及外置电源后再插芯片');return true;}
      animation={kind:'insert',from:holder.position.clone(),elapsed:0};
      ring.visible=false;redraw();return true;
    }
    return true;
  }
  function update(dt,ray){
    if(animation){
      const above=seat.clone().add(new THREE.Vector3(0,0,1.4));
      if(powered()){
        animation=null;
        ring.visible=false;
        setPose();
        notify('电源已开启，操作中止。按 Esc 放回夹具，断电后再试。');
        return true;
      }
      animation.elapsed=Math.min(.30,animation.elapsed+dt);
      const progress=animation.elapsed/.30;
      if(animation.kind==='extract'){
        holder.position.lerpVectors(seat,above,progress);
        loose.position.copy(holder.position);
        if(progress===1){
          animation=null;installed=false;
          change('chip','芯片已拔出 · 点击芯片架放回');
        }
      }else{
        if(progress<.40)holder.position.lerpVectors(animation.from,above,progress/.40);
        else holder.position.lerpVectors(above,seat,(progress-.40)/.60);
        setPose();
        if(progress===1){
          animation=null;installed=true;
          change('return','µA741 已插入 '+socketName+' · 点击桌面芯片架放下夹具');
        }
      }
      return true;
    }
    if(phase==='parked'||!ray.intersectPlane(plane,point))return false;
    const aligned=phase==='chip'&&near(ray,seat,1.05);
    ring.visible=aligned;
    if(aligned)point.copy(seat).add(new THREE.Vector3(0,0,1.3));
    else if(phase==='tool'&&near(ray,pocket,1.1))point.copy(pocket).add(new THREE.Vector3(0,0,.8));
    point.x=THREE.MathUtils.clamp(point.x,-64,64);
    point.y=THREE.MathUtils.clamp(point.y,-43,8);
    const moved=holder.position.distanceToSquared(point)>.0004;
    if(moved)holder.position.lerp(point,Math.min(1,dt*20));
    setPose();
    return moved;
  }
  function cancel(){
    if(phase==='parked')return false;
    animation=null;holder.position.copy(parkedPos);change('parked','夹具已放回芯片架');
    return true;
  }
  return {
    get active(){return phase!=='parked';},get installed(){return installed;},get phase(){return phase;},
    guideAnchor(){
      const point=phase==='tool'?pocket:phase==='chip'||phase==='extract'?seat:home;
      const lift=phase==='tool'?1.2:point===seat?1.4:phase==='return'?0:1.5;
      const position=point.clone();
      position.z+=lift;
      return board.localToWorld(position);
    },
    positions:{home:home.clone(),seat:seat.clone(),pocket:pocket.clone()},
    setInstalled(value){
      installed=!!value;animation=null;holder.position.copy(parkedPos);
      change('parked');
    },
    describe,press,update,cancel
  };
}
