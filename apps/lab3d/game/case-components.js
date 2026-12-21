import * as THREE from 'three';

export function addCaseComponents(board,layout,ports){
  const up=new THREE.Vector3(0,1,0);
  const material=(color,metalness=0)=>new THREE.MeshStandardMaterial({color,metalness,roughness:.46});
  const metal=material(0xb4bbc4,.75),resistor=material(0xc5a579),dark=material(0x2b2827);
  const film=material(0xe5a750),cap=material(0x395774),band=material(0x976031),mark=material(0xece4c6);
  function cylinder(group,a,b,r,finish){
    const dir=b.clone().sub(a);
    if(dir.lengthSq()<.0006)return;
    const mesh=new THREE.Mesh(new THREE.CylinderGeometry(r,r,dir.length(),10),finish);
    mesh.position.copy(a).lerp(b,.5);mesh.quaternion.setFromUnitVectors(up,dir.normalize());group.add(mesh);
    return mesh;
  }
  const groups=new Map();
  layout.parts.forEach((part,index)=>{
    const pins=part.nets.map(net=>ports.get(layout.assigned.get(net)).pos);
    const [a,b]=pins;
    const group=new THREE.Group();group.name=part.ref+' · '+part.value;
    board.add(group);groups.set(part.ref,group);
    const axis=b.clone().sub(a).normalize();
    const z=Math.max(...pins.map(pin=>pin.z))+.47+(index%4)*.18;
    const center=a.clone().lerp(b,.5).setZ(z);
    group.userData.controlPoint=center.clone();
    const type=part.component_type;
    if(type==='can'){
      cylinder(group,center,center.clone().setZ(z+.7),.29,cap);
      cylinder(group,center.clone().setZ(z+.7),center.clone().setZ(z+.76),.267,metal);
      const polarity=new THREE.Mesh(new THREE.BoxGeometry(.055,.33,.54),mark);
      polarity.position.copy(center).addScaledVector(axis,.267);polarity.position.z=z+.35;group.add(polarity);
    }else if(pins.length===3||type==='slide'||type==='film'){
      const body=new THREE.Mesh(new THREE.BoxGeometry(type==='film'?.65:.52,.4,.4),type==='film'?film:dark);
      body.position.copy(center);group.add(body);
    }else{
      const half=Math.min(.37,a.distanceTo(b)*.27);
      const left=center.clone().addScaledVector(axis,-half),right=center.clone().addScaledVector(axis,half);
      const diode=type==='diode',radius=diode?.115:.144;
      cylinder(group,left,right,radius,diode?dark:resistor);
      for(const pos of diode?[.76]:[.18,.34,.52,.85]){
        cylinder(group,left.clone().lerp(right,pos-.043),left.clone().lerp(right,pos+.043),radius+.006,diode?mark:pos===.85?band:dark);
      }
    }
    pins.forEach((pin,i)=>{
      const rise=pin.clone().setZ(z-.06);
      const end=center.clone().addScaledVector(axis,i===0?-.24:i===1?.24:0);
      cylinder(group,pin,rise,.031,metal);cylinder(group,rise,end,.031,metal);
    });
  });
  return groups;
}

