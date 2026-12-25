import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {applyLabMaterialStyle} from './material-quality.js';

const deskOrigin=[-.75,-.91,.784];
// Blender exports metres, Y-up. The 0408 work surface uses centimetres, Z-up.
const dressing=[
  ['CHALK_02',[0,0,0],0,0,'chalk'],
  ['DOC_Manual',[-1.531,-.906,.784],4,0,'manual'],

  ['DOC_Terminal',[.554,-.902,.784],-23,0],
  ['LAMP_CLAMP',[-1.694,-.691,.784],90,0,'lamp'],
  ['RACK_PROBE',[-.034,-.902,.794],2,0],
  ['HOOKS_WALL',[3.945,.46,1.64],-90,0],
  ['INS_SCOPE',[-2.32,1.48,.784],3,0],
  ['INS_GENERATOR',[-1.70,1.48,.784],0,0],
  ['INS_PSU',[.858,1.45,.784],-16,0],
  ['BOARD_05',[-2.03,1.18,.784],-5,0],
  ['BOARD_09',[.53,1.208,.784],-4,0]
];

export function place(asset,position,heading,tilt,station) {
  const group=new THREE.Group();
  group.name=asset.name;
  group.userData.station=station;
  group.position.set(...position.map((v,i)=>(v-deskOrigin[i])*100));
  group.rotation.set(THREE.MathUtils.degToRad(tilt),0,THREE.MathUtils.degToRad(heading),'ZYX');
  asset.rotation.x=Math.PI/2;
  asset.scale.setScalar(100);
  group.add(asset);
  return group;
}

// Batch rigid copies by material, within a spatial chunk of the room or prop so
// Three.js frustum culling can drop off-screen regions instead of one giant mesh
// spanning the whole classroom. Preserve source attributes, textures and transparency.
export function batchRigid(group, preserve = () => false, options = {}) {
  const chunkSize=options.chunkSize??240;
  group.updateWorldMatrix(true,true);
  const inverse=group.matrixWorld.clone().invert();
  const buckets=new Map();
  const center=new THREE.Vector3();
  group.traverse(node=>{
    if(!node.isMesh || !node.visible || preserve(node) || Array.isArray(node.material) ||
      node.material.transparent || node.isSkinnedMesh || node.isInstancedMesh ||
      node.morphTargetInfluences?.length || node.geometry.groups.length>1) return;
    const layout=Object.entries(node.geometry.attributes).sort(([a],[b])=>a.localeCompare(b));
    if(layout.some(([,a])=>a.isInterleavedBufferAttribute))return;
    let chunk='';
    if(chunkSize>0){
      if(!node.geometry.boundingBox)node.geometry.computeBoundingBox();
      node.geometry.boundingBox.getCenter(center).applyMatrix4(node.matrixWorld);
      chunk=`/c${Math.floor(center.x/chunkSize)},${Math.floor(center.y/chunkSize)},${Math.floor(center.z/chunkSize)}`;
    }
    const key=[node.material.uuid,node.userData.classroomBakeRole??'',!!node.geometry.index,
      ...layout.map(([name,a])=>[name,a.itemSize,a.normalized,a.array.constructor.name].join(':'))].join('/')+chunk;
    const bucket=buckets.get(key) || [];
    bucket.push(node);
    buckets.set(key,bucket);
  });
  for(const nodes of buckets.values()){
    if(nodes.length<2)continue;
    const parts=nodes.map(node=>{
      // Reflections need their original winding for front-face culling.
      const transform=inverse.clone().multiply(node.matrixWorld);
      if(transform.determinant()<0)return null;
      const geometry=node.geometry.clone();
      geometry.morphTargetsRelative=false;
      return geometry.applyMatrix4(transform);
    });
    const geometry=parts.includes(null)?null:mergeGeometries(parts);
    for(const part of parts)part?.dispose();
    if(!geometry)continue;
    geometry.computeBoundingBox();
    geometry.computeBoundingSphere();
    const mesh=new THREE.Mesh(geometry,nodes[0].material);
    mesh.name=nodes[0].name+' · batch';
    const bakeRole=nodes[0].userData.classroomBakeRole;
    if(bakeRole)mesh.userData.classroomBakeRole=bakeRole;
    mesh.frustumCulled=true;
    group.add(mesh);
    for(const node of nodes)node.removeFromParent();
  }
}

export async function loadRoom(loader) {
  const asset=(await loader.loadAsync('game/assets/classroom/ENV_Classroom.glb?v=classroom-4')).scene;

  const placed=place(asset,[0,0,0],0,0,'room');
  // Keep the board on its clean runtime material when the low tier swaps the
  // room to the baked atlas. The atlas contains the older dusty board pixels.
  placed.traverse(node=>{
    if (!node.isMesh) return;
    const mats = Array.isArray(node.material) ? node.material : [node.material];
    if (mats.some(mat => /磨砂黑板|半擦掉的粉笔痕/.test(mat?.name || ''))) {
      delete node.userData.classroomBakeRole;
    }
  });
  applyLabMaterialStyle(placed,'room');
  batchRigid(placed);
  return placed;
}


async function attachDressing(loader, attach, recipes) {
  const omitted=[];
  let next=0;
  const loadOne=async([file,position,heading,tilt,station])=>{
    try{
      const {scene}=await loader.loadAsync('game/assets/classroom/'+file+'.glb');
      const prop=place(scene,position,heading,tilt,station);
      if (station === 'chalk') {
        applyLabMaterialStyle(prop,'chalk');
      }
      batchRigid(prop);
      attach(prop);
    }catch(error){
      omitted.push(file);
    }
  };
  // Load props in parallel batches, attaching each as soon as it is ready so the
  // desk becomes usable first and the room fills in progressively.
  const workers=Math.min(4,recipes.length);
  await Promise.all(Array.from({length:workers},async()=>{
    while(next<recipes.length)await loadOne(recipes[next++]);
  }));
  return omitted;
}

export function loadDressing(loader, attach) {
  return attachDressing(loader,attach,dressing.filter(([file, , , ,station])=>
    station!=='chalk'&&!file.startsWith('BOARD_')));
}

export function loadLessonDressing(loader, attach, course) {
  const recipes=dressing.filter(([, , , ,station])=>station==='chalk')
    .map(([, ...rest])=>['CHALK_'+course.id,...rest]);
  if(course.id==='01'&&course.mode!=='case')recipes.push(['PART_01_SAMPLE_TRAY',[-.40,-1.016,.794],-8,0]);
  if(course.id==='09'&&course.mode!=='case')recipes.push(['TRAY_RC_SUBSTITUTIONS',[-.39,-.99,.794],6,0]);
  return attachDressing(loader,attach,recipes);
}
