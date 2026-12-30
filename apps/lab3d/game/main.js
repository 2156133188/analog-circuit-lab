import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { createLeads } from './leads.js';
import { createDevices } from './devices.js';
import { createFeedback } from './feedback.js';
import { createResearch } from './research.js';
import { measureBoard } from './board-sim.js';
import { loadAnalogCase } from './analog-case.js';
import { loadBoard, loadAcMeter } from './board-assets.js';
import {createOriginalReport,createOriginalHandout,createHandoutOnStand,loadCourseDocuments} from './original-documents.js';
import { loadRoom,loadDressing,loadLessonDressing } from './classroom.js';
import { applyMaterialQuality,registerBakedAsset,isSharedBakedMaterial } from './material-quality.js';
import { worldPoint,stationAngle,modelPlacement } from './layout.js';
import { instrumentFace,loadInstruments } from './instruments.js';
import {createCourseGuide} from './guide-course.js';
import {createLab00Guide,lab00Connections,nearLab00Instrument,restoreLab00View} from './guide-lab00.js';
import {createGuide} from './guide.js';
import {createWaveformCard} from './waveform-card.js';
import {applyView,createViewTravel,sameView,snapshotView} from './bench-camera.js';
import {createDemoCursor} from './demo-cursor.js';
import {loadShortcuts, movement, shortcutKey, actionNames} from './shortcuts.js';
import {bindShortcutSettings} from './shortcut-settings.js';
import { icon } from './ui/icons.js';
import {createFirstPaint} from './transition.js';
import {createSchematicPanel} from './schematic/panel.js';

const host=document.getElementById('view'), hint=document.getElementById('hint'), error=document.getElementById('error');
const feedback=createFeedback();
const tip=document.createElement('div');tip.id='pointer-tip';tip.setAttribute('role','tooltip');document.body.appendChild(tip);
const canvas=document.createElement('canvas');
let gl=null, contextFallback=false;
try{gl=canvas.getContext('webgl2',{antialias:true,powerPreference:'high-performance'});}catch{}
if(!gl){
  try{gl=canvas.getContext('webgl2',{antialias:false,powerPreference:'default',failIfMajorPerformanceCaveat:false});}catch{}
  contextFallback=!!gl;
}
if(!gl)throw new Error('当前窗口的 WebGL2 已不可用。请关闭实验台窗口，再双击「启动实验台.cmd」打开。');
const debug=gl.getExtension('WEBGL_debug_renderer_info');
const adapter=gl.getParameter(debug?.UNMASKED_RENDERER_WEBGL ?? gl.RENDERER);
if(/swiftshader|llvmpipe|basic render driver|software rasterizer/i.test(adapter)){
  gl.getExtension('WEBGL_lose_context')?.loseContext();
  throw new Error('当前窗口使用软件渲染。请关闭实验台窗口，再双击「启动实验台.cmd」打开。');
}
const renderer=new THREE.WebGLRenderer({canvas,context:gl,antialias:!contextFallback,powerPreference:contextFallback?'default':'high-performance'});
let frameDirty=true, benchPainted=false, playing=false, paintSession;
const inputBlocked=()=>document.body.hasAttribute('data-transitioning');
export const contextLost=()=>gl.isContextLost();
export const hasPaint=id=>benchPainted&&paintSession?.id===id&&!gl.isContextLost();
let rafId=0, lastFrameTime=0;
let canvasRect={left:0,top:0,width:innerWidth,height:innerHeight};
let backgroundChunks=[], backgroundVersion=0, backgroundVisibilityKey='';
function measureCanvas(){
  const r=canvas.getBoundingClientRect();
  canvasRect.left=r.left;canvasRect.top=r.top;canvasRect.width=r.width;canvasRect.height=r.height;
  return canvasRect;
}
function requestFrame(){
  if(rafId||document.hidden||!playing)return;
  rafId=requestAnimationFrame(frame);
}
function redraw(){frameDirty=true;requestFrame();}
const qualityKey='analog-lab-quality-v1';
const qualityTiers=['auto','high','medium','low'];
let qualityTier='auto', resolvedQuality='high', qualityReason='auto';
try{const saved=localStorage.getItem(qualityKey);if(qualityTiers.includes(saved))qualityTier=saved;}catch{}
const SOFTWARE_GPU=/swiftshader|llvmpipe|softpipe|software rasterizer|basic render|microsoft basic|lavapipe/;
const DISCRETE_GPU=/(?:nvidia|geforce|quadro|tesla|\brtx\b|\bgtx\b)|radeon\s*(?:rx|pro|vii)\b|firepro|intel\s*(?:\(r\)\s*)?arc\b|apple\s*m\d+\s*(?:pro|max|ultra)\b/;
const INTEGRATED_GPU=/intel|uhd|iris|\bhd\s*graphics\b|radeon\s*(?:\(tm\)\s*)?(?:vega\s*\d*\s*)?graphics|apple\s*(?:m\d|gpu)|mali|adreno|powervr|vivante/;
function detectAutoQuality(){
  const cores=navigator.hardwareConcurrency||0;
  const name=(adapter||'').toLowerCase();
  const lowSpec=cores>0&&cores<=4;
  if(SOFTWARE_GPU.test(name)){qualityReason='software';return 'low';}
  if(!contextFallback&&DISCRETE_GPU.test(name)){qualityReason='discrete';return 'high';}
  if(contextFallback){qualityReason='fallback';return lowSpec?'low':'medium';}
  if(INTEGRATED_GPU.test(name)){qualityReason='integrated';return lowSpec?'low':'medium';}
  if(cores>0&&cores<=4){qualityReason='low-cores';return 'medium';}
  qualityReason='default';return 'high';
}
resolvedQuality=qualityTier==='auto'?detectAutoQuality():qualityTier;
function qualityCap(){return resolvedQuality==='high'?2:resolvedQuality==='medium'?1.5:1;}
function qualityPixelRatio(){return Math.min(devicePixelRatio||1,qualityCap());}
const maxAnisotropy=renderer.capabilities.getMaxAnisotropy()||1;
function applyTextureQuality(root){
  const anisotropy=Math.min(maxAnisotropy,resolvedQuality==='high'?16:resolvedQuality==='medium'?8:4);
  root.traverse(node=>{
    if(!node.isMesh)return;
    for(const material of (Array.isArray(node.material)?node.material:[node.material])){
      for(const texture of [material?.map,material?.normalMap,material?.roughnessMap,material?.aoMap]){
        if(!texture)continue;
        if(texture.isCanvasTexture){
          texture.generateMipmaps=true;
          texture.minFilter=THREE.LinearMipmapLinearFilter;
        }
        if(texture.anisotropy===anisotropy)continue;
        texture.anisotropy=anisotropy;
        texture.needsUpdate=true;
      }
    }
  });
}
renderer.setSize(innerWidth,innerHeight);
renderer.outputColorSpace=THREE.SRGBColorSpace; renderer.toneMapping=THREE.NeutralToneMapping; renderer.toneMappingExposure=.94;
// r187's PCFShadowMap uses soft, filtered Vogel disk samples.
renderer.shadowMap.enabled=true;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.type=THREE.PCFShadowMap; host.appendChild(renderer.domElement);
window.addEventListener('resize',measureCanvas);
measureCanvas();
const scene=new THREE.Scene(); scene.background=new THREE.Color(0xeaf0f6);
const pmrem=new THREE.PMREMGenerator(renderer);
const studio=new RoomEnvironment();
const envMap=pmrem.fromScene(studio,.04).texture;
scene.environment=envMap;scene.environmentIntensity=.28;
if(scene.environmentRotation)scene.environmentRotation.x=Math.PI/2;
studio.dispose();
pmrem.dispose();
const hemi=new THREE.HemisphereLight(0xf5f8fc,0x4a565e,.20);hemi.position.set(0,0,1);scene.add(hemi);
const key=new THREE.DirectionalLight(0xfffdf8,1.92);
key.target.position.set(0,-15,0);
key.position.copy(key.target.position).add(new THREE.Vector3(-37,-54,140));
key.castShadow=true;
key.shadow.mapSize.set(2048,2048);
key.shadow.bias=-.00010;
key.shadow.normalBias=.06;
key.shadow.radius=1.6;
scene.add(key,key.target);
// Fit the main bench and its instruments in light space (world units are cm).
scene.updateMatrixWorld(true);
key.shadow.updateMatrices(key);
const shadowBounds=new THREE.Box3();
for(const x of [-97,97])for(const y of [-79,48])for(const z of [-1,32]){
  shadowBounds.expandByPoint(new THREE.Vector3(x,y,z).applyMatrix4(key.shadow.camera.matrixWorldInverse));
}
Object.assign(key.shadow.camera,{
  left:shadowBounds.min.x,right:shadowBounds.max.x,
  bottom:shadowBounds.min.y,top:shadowBounds.max.y,
  near:Math.max(.5,-shadowBounds.max.z),far:-shadowBounds.min.z
});
key.shadow.camera.updateProjectionMatrix();
const lampLight=new THREE.SpotLight(0xffd39b,0,105,Math.PI/5,.6,1.3);lampLight.position.set(-82,8,46);lampLight.target.position.set(-50,-7,0);scene.add(lampLight,lampLight.target);let lampOn=false;
function toggleLamp(){lampOn=!lampOn;redraw();lampLight.intensity=lampOn?1200:0;model?.traverse(o=>{if(o.isMesh&&stationOf(o)==='lamp'){for(const m of (Array.isArray(o.material)?o.material:[o.material]))if(m.emissive&&/opal|lens|diffuser/i.test(m.name)){m.emissive.set(lampOn?0xffbb66:0x000000);m.emissiveIntensity=lampOn?1.5:0}}});feedback.play('button');show(lampOn?'台灯已开启':'台灯已关闭',1800)}
const fill=new THREE.DirectionalLight(0xe4eefc,.22);fill.position.set(55,25,55);scene.add(fill);
function disposeShadowMap(){
  const map=key.shadow.map;
  if(!map)return;
  map.depthTexture?.dispose();
  map.dispose();
  key.shadow.map=null;
}
function applyQualityConfig(){
  renderer.setPixelRatio(qualityPixelRatio());
  renderer.setSize(innerWidth,innerHeight);
  const shadowsOn=resolvedQuality!=='low';
  const mapSize=resolvedQuality==='high'?2048:1024;
  const shadowsChanged=renderer.shadowMap.enabled!==shadowsOn||key.castShadow!==shadowsOn||key.shadow.mapSize.x!==mapSize;
  renderer.shadowMap.enabled=shadowsOn;
  key.castShadow=shadowsOn;
  if(!shadowsOn){
    disposeShadowMap();
  }else if(key.shadow.mapSize.x!==mapSize){
    key.shadow.mapSize.set(mapSize,mapSize);
    disposeShadowMap();
  }
  if(shadowsChanged){
    renderer.shadowMap.needsUpdate=true;
    scene.traverse(node=>{
      if(!node.isMesh)return;
      for(const material of (Array.isArray(node.material)?node.material:[node.material]))if(material)material.needsUpdate=true;
    });
  }
  // Keep the same light balance on surfaces that retain PBR across tiers.
  applyMaterialQuality(resolvedQuality,()=>{applyTextureQuality(scene);redraw();},maxAnisotropy);
  applyTextureQuality(scene);
}
let syncQualityUI=null;
function setQuality(tier){
  if(!qualityTiers.includes(tier))return resolvedQuality;
  qualityTier=tier;
  try{localStorage.setItem(qualityKey,tier);}catch{}
  resolvedQuality=tier==='auto'?detectAutoQuality():tier;
  applyQualityConfig();
  syncQualityUI?.();
  updateBackgroundVisibility(true);
  redraw();
  return resolvedQuality;
}
applyQualityConfig();
function baseFov(){return THREE.MathUtils.clamp(38 + Math.max(0,1.35-innerWidth/innerHeight)*12,38,48)}
const camera=new THREE.PerspectiveCamera(baseFov(),innerWidth/innerHeight,.2,2400);camera.up.set(0,0,1);
const homePos=new THREE.Vector3(1,-98,57.5),homeTarget=new THREE.Vector3(-2.5,-2,6);camera.position.copy(homePos);camera.lookAt(homeTarget);
const goalPos=homePos.clone(),goalTarget=homeTarget.clone(),target=homeTarget.clone();
let demoStation=null,demoManualStation=null;
function manualView(){
  if(guide?.demoLocked)demoManualStation=demoStation;
  framedStation=null;
  if(travel)freezeView();
}
function followDemo(station){
  if(guide?.demoLocked){
    if(demoManualStation===station)return false;
    demoStation=station;
    demoManualStation=null;
  }
  return true;
}
let framedStation=null,goalFov=camera.fov,travel=null,arrival=null;
const demoCursor=createDemoCursor({camera,canvas,getRect:()=>canvasRect,onActivity:requestFrame});
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
function placeCamera(){
  camera.updateProjectionMatrix();
  camera.lookAt(target);
  camera.updateMatrixWorld();
}
const manualGoalTarget=new THREE.Vector3();
let dampActive=false;
function beginTravel(station,{instant=false,teach=true}={}){
  dampActive=false;manualGoalTarget.copy(target);
  framedStation=station;
  arrival=teach?station?'focus':'overview':null;
  const current=snapshotView(camera,target);
  const destination={pos:goalPos.clone(),target:goalTarget.clone(),fov:goalFov};
  if(instant||reducedMotion.matches||sameView(current,destination)){
    applyView(destination,camera,target);
    placeCamera();
    finishTravel();
  }else{
    travel=createViewTravel(current,destination,hardware?.supports?.[0]);
  }
  redraw();
}
function finishTravel(){
  travel=null;
  manualGoalTarget.copy(target);
  const event=arrival;
  arrival=null;
  if(event==='overview'||(event==='focus'&&(instrumentStations.has(framedStation)||framedStation==='board'))){
    tutorialEvent(event,framedStation);
  }
}
function freezeView(){
  if(travel)framedStation=null;
  travel=null;
  arrival=null;
  dampActive=false;
  goalPos.copy(camera.position);
  goalTarget.copy(target);
  manualGoalTarget.copy(target);
  goalFov=camera.fov;
}
const _bgFrustum=new THREE.Frustum(), _bgMatrix=new THREE.Matrix4(), _bgForward=new THREE.Vector3();
function registerBackground(root){
  if(!root)return;
  root.updateWorldMatrix(true,true);
  let added=false;
  root.traverse(node=>{
    if(!node.isMesh)return;
    const box=new THREE.Box3().setFromObject(node);
    if(box.isEmpty())return;
    node.frustumCulled=true;
    const center=box.getCenter(new THREE.Vector3());
    const radius=box.getSize(new THREE.Vector3()).length()/2;
    backgroundChunks.push({mesh:node,center,radius,sphere:new THREE.Sphere(center,radius)});
    added=true;
  });
  if(added){
    backgroundVersion++;
    backgroundVisibilityKey='';
  }
}
function updateBackgroundVisibility(force=false){
  if(!backgroundChunks.length)return;
  const pos=camera.position,q=camera.quaternion;
  const closeView=!!framedStation&&!travel;
  const key=`${closeView}|${resolvedQuality}|${backgroundVersion}|${Math.round(camera.fov*100)}|${Math.round(camera.aspect*1000)}|${Math.round(pos.x/4)},${Math.round(pos.y/4)},${Math.round(pos.z/4)},${Math.round(q.x*200)},${Math.round(q.y*200)},${Math.round(q.z*200)},${Math.round(q.w*200)}`;
  if(!force&&key===backgroundVisibilityKey)return;
  backgroundVisibilityKey=key;
  camera.updateMatrixWorld();
  camera.getWorldDirection(_bgForward);
  _bgMatrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
  _bgFrustum.setFromProjectionMatrix(_bgMatrix);
  const closeMode=closeView&&resolvedQuality!=='high';
  const keepRadius=190;
  for(const entry of backgroundChunks){
    let show=true;
    if(closeView){
      const dot=_bgForward.x*(entry.center.x-pos.x)+_bgForward.y*(entry.center.y-pos.y)+_bgForward.z*(entry.center.z-pos.z);
      if(dot<-entry.radius)show=false;
    }
    if(show&&closeMode){
      const nearest=Math.sqrt(entry.center.distanceToSquared(target))-entry.radius;
      if(nearest>keepRadius||!_bgFrustum.intersectsSphere(entry.sphere))show=false;
    }
    if(entry.mesh.visible!==show)entry.mesh.visible=show;
  }
}
const raycaster=new THREE.Raycaster(),pointer=new THREE.Vector2(),clock=new THREE.Clock(),keys=new Set();
let model,devices,leads,research,report,hardware,openTask,waveformCard,roomReady=false,dressingDone=false,down=null,lastX=0,lastY=0,moving=false,result,hoverControl=null,mouseX=0,mouseY=0;
let patchLimit=0;
// View sensitivity preferences (persisted in localStorage, applied live).
const shortcuts=loadShortcuts();
const viewSettingsKey='analog-lab-view-settings-v1';
const viewSettings={orbit:1,zoom:1,damping:true};
try{
  const saved=JSON.parse(localStorage.getItem(viewSettingsKey)||'null');
  if(saved){if(Number.isFinite(+saved.orbit))viewSettings.orbit=THREE.MathUtils.clamp(+saved.orbit,.4,2.5);if(Number.isFinite(+saved.zoom))viewSettings.zoom=THREE.MathUtils.clamp(+saved.zoom,.5,2);if(typeof saved.damping==='boolean')viewSettings.damping=saved.damping;}
}catch{}
function saveViewSettings(){try{localStorage.setItem(viewSettingsKey,JSON.stringify(viewSettings));}catch{}}
let course, state, lessonRoot, lessonDisposers=[], guide, schematic, transitioning=false;
const startupCheck=new URLSearchParams(location.search).has('startup-check');
const names={millivolt:'交流毫伏表',task:'实验讲义',manual:'仪器手册',research:'实验研究手册',record:'数据记录表',negPsu:'负电源',chalk:'黑板',board:'实验板',psu:'直流电源',gen:'AFG-2005 函数发生器',scope:'GDS-1102A-U 示波器',dmm:'万用表'};
const instrumentStations=new Set(['scope','gen','psu','negPsu','dmm','millivolt']);
function tutorialEvent(type,station){
  if(!playing||transitioning||guide?.demoLocked)return;
  if(course.id!=='00'){
    window.dispatchEvent(new CustomEvent('lab:tutorial-event',{detail:{type,station}}));
    return;
  }
  if(guide?.operationLocked)return;
  const view=state.lab00;
  const step=guide?.step?.id;
  let flag;
  if(step==='intro:view'&&['move','up','down','camera','hints'].includes(type))flag=type;
  if(step==='intro:focus'){
    if(type==='focus'&&['gen','scope'].includes(station))flag=station+'Focus';
    if(type==='overview'&&view.genFocus&&view.scopeFocus)flag='overview';
  }
  if(flag&&!view[flag]){view[flag]=true;guide.refresh();}
}
window.addEventListener('lab:reader-toggle',event=>{
  const {open,kind}=event.detail;
  document.getElementById(kind==='report'?'nav-report':'nav-handout').setAttribute('aria-expanded',String(open));
  if(!open||!playing)return;
  clearPointer(true);
  tutorialEvent('document');
});
window.addEventListener('lab:compare-mode',({detail})=>{
  if(!detail?.active||course?.id!=='00'||detail.courseId!==course.id)return;
  state.lab00??={};
  state.lab00.compareVisited=true;
  guide?.refresh?.();
});
function returnToOverview(){
  if(!playing)return;
  if(guide?.demoLocked)guide.stopDemo();
  clearPointer(true);
  goHome();
}
document.getElementById('nav-overview').addEventListener('click',returnToOverview);
const undoButton=document.getElementById('nav-undo');
let wiringHistory=[];
function recordWiring(edit){
  // Synchronized demos change the circuit outside the student's edit history.
  if(guide?.demoLocked){wiringHistory=[];return;}
  wiringHistory.push(edit);
  if(wiringHistory.length>50)wiringHistory.shift();
}
function canUndoWiring(){
  return playing&&!transitioning&&!guide?.wiringLocked&&!guide?.drawerOpen&&
    Boolean(hardware?.patchHeld||leads?.held||wiringHistory.length);
}
function syncUndoButton(){
  const disabled=!canUndoWiring();
  if(undoButton.disabled!==disabled)undoButton.disabled=disabled;
}
function undoWiring(){
  if(!canUndoWiring()||down||document.querySelector('dialog[open]'))return;
  let message;
  if(hardware?.patchHeld){
    hardware.cancelPatch();
    message='已取消本次接线';
  }else if(leads.held){
    leads.undoLead();
    message='已放回导线';
  }else{
    const edit=wiringHistory.pop();
    if(edit.type==='patch'){
      hardware.undoPatch(edit);
      feedback.play(edit.connected?'unplug':'insert');
      message=edit.connected?'已撤销接线':'已恢复拔出的跳线';
    }else{
      leads.undoLead(edit);
      message='已恢复'+(leads.info[edit.id]?.name??'导线')+'的位置';
    }
  }
  pendingHover=null;
  showTip('');
  show(message,2000);
  guide?.refresh?.();
  syncUndoButton();
  redraw();
}
undoButton.addEventListener('click',undoWiring);
const pointNames={vcc:'VCC',gnd:'GND',in:'IN',b:'B',c:'C',e:'E',out:'OUT'};
function show(text,ms=3000){
  if(down?.device?.kind==='dial'&&tip.style.display==='block')return;
  hint.textContent=text;hint.classList.remove('hidden');clearTimeout(show.timer);if(ms)show.timer=setTimeout(()=>hint.classList.add('hidden'),ms);
}
const dialCenter=new THREE.Vector3();
function projectDial(mesh){
  mesh.getWorldPosition(dialCenter).applyMatrix4(camera.matrixWorldInverse);
  const depth=-dialCenter.z;
  dialCenter.applyMatrix4(camera.projectionMatrix);
  return {x:(1+dialCenter.x)*canvasRect.width/2,y:(1-dialCenter.y)*canvasRect.height/2,depth};
}
function dialPointerOffset(device,event){
  const {x,y,depth}=projectDial(device.mesh);
  return {
    x:event.clientX-canvasRect.left-x,y:event.clientY-canvasRect.top-y,
    radius:screenPixels(device.mesh.geometry.parameters.width/2,depth)
  };
}
// Keep both kinds of labels outside the printed scale as the user zooms.
function meterLabelPositions(w,h){
  const mesh=devices.controls.get('dmmMode')?.mesh;
  if(!mesh)return [];
  const {x,y,depth}=projectDial(mesh);
  if(depth<=0)return [];
  const gap=screenPixels(faces.dmm.width/2,depth)+h/3;
  const edge=h/3,right=canvasRect.width-w-edge;
  const top=courseNavigation.getBoundingClientRect().bottom+edge;
  const bottom=canvasRect.height-(guide?.bottomClearance??0)-edge-h;
  const candidates=[{x:x+gap,y:y-h/2},{x:x-gap-w,y:y-h/2},
    {x:x-w/2,y:y+gap},{x:x-w/2,y:y-gap-h}];
  const available=candidates.filter(p=>p.x>=edge&&p.x<=right&&p.y>=top&&p.y<=bottom);
  if(available.length)return available;
  // At high zoom the dial can fill the viewport. Use the far clear corner.
  return [{x:x<canvasRect.width/2?right:edge,y:y<(top+bottom+h)/2?bottom:top}];
}
let tipText='',tipW=0,tipH=0;
function showTip(text,device){
  text=text||'';
  if(text!==tipText){
    tipText=text;
    tip.textContent=text;
    tip.style.display=text?'block':'none';
    if(text){tipW=tip.offsetWidth;tipH=tip.offsetHeight;}
  }
  if(!text){guide?.setPointerTip(null);return;}
  const edge=tipH/4;
  const right=innerWidth-tipW-edge,bottom=innerHeight-tipH-edge;
  const placement=device?.key==='dmmMode'?meterLabelPositions(tipW,tipH)[0]:null;
  const left=placement?.x??Math.min(mouseX+16,right);
  const top=placement?.y??Math.min(mouseY+19,bottom);
  tip.style.left=left+'px';
  tip.style.top=top+'px';
  guide?.setPointerTip({key:device?.key,left,top,right:left+tipW,bottom:top+tipH});
}
function controlTip(device,hover=false){
  const label=typeof device.label==='function'?device.label():device.label;
  if(/^scopeF[1-5]$/.test(device.key)||device.key==='scopeVariable')return label;
  if(device.kind==='dial')return hover?label+' · 拖动或点击调节':label;
  return label+' · 点击操作';
}
function showControlTip(device){
  if(device)showTip(controlTip(device),device);
}
let circuitKey;
const stationMeshes=new Map();
const roomParts=new Set(['room','bench','studio','lamp','card']);
const faces={
  scope:instrumentFace('scope'),
  gen:instrumentFace('gen'),
  psu:{center:[-28.2,8.79,8.52],width:15,height:15.8,angle:13,rise:4},
  negPsu:{center:[-28.2,8.79,8.52],width:15,height:15.8,angle:-9,rise:8},
  board:{center:[-5,-12.4,4.35],width:47.35,height:30.54},
  dmm:instrumentFace('dmm')
};
const nearInstruments=new Map(),panelCenter=new THREE.Vector3();
function nearInstrument(station){
  if(course?.id!=='00'||!course.guided||!instrumentStations.has(station))return false;
  const face=station==='millivolt'?hardware?.meterFace:faces[station];
  if(!face)return false;
  if(face.center.isVector3)panelCenter.copy(face.center);
  else panelCenter.fromArray(worldPoint(station,face.center));
  const distance=panelCenter.distanceTo(camera.position);
  panelCenter.project(camera);
  // Only count magnification when the instrument is in view, not its neighbor.
  const centered=Math.abs(panelCenter.x)<.75&&Math.abs(panelCenter.y)<.75&&Math.abs(panelCenter.z)<1;
  const fill=centered?Math.max(face.width/camera.aspect,face.height)*camera.projectionMatrix.elements[5]/(2*distance):0;
  const near=nearLab00Instrument(distance,fill,nearInstruments.get(station));
  nearInstruments.set(station,near);
  return near;
}
// Sample the instruments independently of the solver and the animation loop.
let sampleTimer=0, instrumentInput;
function syncSampling(){
  const active=playing&&!transitioning&&!document.hidden&&!gl.isContextLost()&&
    hardware?.solverReady!==false&&devices?.canResample()&&!document.querySelector('dialog[open]');
  if(!active){
    clearTimeout(sampleTimer);
    sampleTimer=0;
  }else if(!sampleTimer)sampleTimer=setTimeout(sampleInstruments,900);
  return active;
}
function updateReadouts(){
  waveformCard?.update();
  if(hardware?.meterFace)hardware.updateMeter(devices.measuredResult());
}
function sampleInstruments(){
  sampleTimer=0;
  if(!syncSampling()||!devices.resample())return;
  updateReadouts();
  if(guide?.step?.action==='capture'&&!guide.operationLocked)guide.refresh();
  redraw();
}
function refresh(solved=false){
  redraw();
  const key=JSON.stringify([state.psuOn,state.voltage,state.genOn,state.frequency,state.vpp,
    state.waveform,state.genOffset,state.genDuty,state.leads,state.negOn,state.negativeVoltage,state.dmmMode,state.dmmRange,state.dmmSocket,state.bias,state.load,
    state.tail,state.balance,state.loop,state.feedback,state.K1,state.K2,state.patches,state.realCaseRevision]);
  if(key!==circuitKey){
    result=hardware.measure ? hardware.measure() : measureBoard(course,state,hardware.components);
    circuitKey=key;
    solved=true;
    if(result.fault)show(result.fault,4000);
  }
  // The worker updates result in place. Give each solve its own identity
  // without copying waveform arrays or resampling on menu changes.
  if(solved||instrumentInput?.fault!==result.fault)instrumentInput={...result};
  devices?.update(instrumentInput);
  hardware?.update?.(result);
  updateReadouts();
  guide?.refresh?.();
  schematic?.refresh();
  syncSampling();
}
function stationOf(obj){
  for(let node=obj;node;node=node.parent)if(node.userData.station)return node.userData.station;
  return null;
}
function registerVisual(root,castsShadow){
  root.updateWorldMatrix(true,true);
  applyTextureQuality(root);
  root.traverse(node=>{
    if(!node.isMesh)return;
    node.receiveShadow=!node.userData.pickOnly;
    node.castShadow=castsShadow&&!node.userData.pickOnly&&!node.userData.noShadow;
    if(node.userData.instrumentVisual||node.userData.skipStationRaycast)return;
    const station=stationOf(node);
    if(!station || station==='room' || station==='bench')return;
    node.geometry.computeBoundingBox();
    const meshes=stationMeshes.get(station) || [];
    meshes.push(node);
    stationMeshes.set(station,meshes);
  });
}
function shiftForGuidePanel(fov){
  const rect=schematic?.bounds();
  if(!rect)return;
  const top=rect.width>innerWidth/2;
  const fraction=Math.min(.44,top?rect.bottom/innerHeight:rect.width/innerWidth);
  const distance=goalPos.distanceTo(goalTarget);
  if(distance<.01)return;
  const half=Math.tan(THREE.MathUtils.degToRad(fov/2))*camera.aspect*distance;
  const right=new THREE.Vector3().subVectors(goalTarget,goalPos).cross(camera.up);
  if(right.lengthSq()<.0001)right.set(1,0,0);right.normalize();
  const forward=new THREE.Vector3().subVectors(goalTarget,goalPos).normalize();
  const up=right.clone().cross(forward);
  const offset=top?up.multiplyScalar(half*fraction/camera.aspect):right.multiplyScalar(half*fraction*(rect.left<innerWidth/2?-1:1));
  const retreat=forward.multiplyScalar(-distance*fraction);
  goalPos.add(offset).add(retreat);goalTarget.add(offset);
}
function focusStation(station){
  if(!model||!Object.hasOwn(names,station))return;
  if(station==='task'){openTask?.();return;}
  if(station==='record')return focusReport();
  if(station==='board'&&guide?.step?.wiringReady!==undefined&&hardware?.focusBounds){
    const {id,port}=guide.step.automation;
    const socket=hardware.targets.find(item=>item.id===port)?.pos;
    if(socket)return focusWiring(leads.held===id?[socket]:[leads.leadPosition(id),socket]);
  }
  const face=station==='board'?null:station==='millivolt'?hardware?.meterFace:faces[station];
  const meshes=stationMeshes.get(station);
  if(!meshes?.some(isVisible))return;
  
  goalFov=baseFov();
  const vertical=Math.tan(THREE.MathUtils.degToRad(goalFov/2));
  const horizontal=vertical*camera.aspect;
  if(face){
    if(face.center.isVector3)goalTarget.copy(face.center);
    else goalTarget.fromArray(worldPoint(station,face.center));
    const wavePanel=station==='scope'&&waveformCard?.element;
    const panelFraction=wavePanel&&!wavePanel.hidden&&innerWidth>=900?(wavePanel.offsetWidth+32)/innerWidth:0;
    const distance=Math.max(face.width/(2*horizontal*(1-panelFraction)),face.height/(2*vertical))*(station==='millivolt'?1.47:1.33);
    if(station==='dmm'){
      // The handheld meter lies face-up: look straight down at its panel (a slight
      // tilt from the front keeps screen-up pointing away from the user).
      const yaw=stationAngle('dmm');
      // Keep the jack row above the guide, including on short laptop screens.
      const clearance=guide?.bottomClearance??0;
      const lift=Math.max(0,clearance-64)/innerHeight;
      const faceDistance=Math.max(face.width/(2*horizontal),face.height*.96/(2*vertical))*1.24*(1+lift);
      goalTarget.y-=lift*faceDistance*vertical;
      goalPos.copy(goalTarget).add(new THREE.Vector3(Math.sin(yaw)*faceDistance*.02,-faceDistance*.19,faceDistance*.982));
    } else {
      const yaw=face.heading??stationAngle(station);
      goalPos.copy(goalTarget).add(new THREE.Vector3(Math.sin(yaw)*distance,-Math.cos(yaw)*distance,face.rise));
      const deck=course?.mode==='case'?hardware?.supports?.[0]:null;
      if(deck&&(station==='gen'||station==='scope')){
        const rearEdge=deck.y+deck.depth/2;
        const panelLow=goalTarget.z-face.height/2+1.25;
        const nearestPanelY=goalTarget.y-Math.abs(Math.sin(yaw))*face.width/2-.75;
        if(goalPos.y<rearEdge&&nearestPanelY>rearEdge){
          const fraction=(nearestPanelY-rearEdge)/(nearestPanelY-goalPos.y);
          goalPos.z=Math.max(goalPos.z,panelLow+(deck.z+1.35-panelLow)/fraction);
        }
      }
      if(panelFraction){
        const shift=new THREE.Vector3(Math.cos(yaw),Math.sin(yaw),0).multiplyScalar(distance*horizontal*panelFraction);
        goalPos.add(shift);goalTarget.add(shift);
      }
    }
  }else{
    const bounds=station==='board'&&hardware?.focusBounds?hardware.focusBounds:new THREE.Box3();
    if(bounds.isEmpty())for(const mesh of meshes)if(isVisible(mesh))bounds.expandByObject(mesh);
    const size=bounds.getSize(new THREE.Vector3());
    bounds.getCenter(goalTarget);
    const front=station==='chalk';
    const distance=front ? Math.max(size.x/(2*horizontal),size.z/(2*vertical))*1.16
      : Math.max(size.x/(2*horizontal),size.y/(2*vertical))*1.28;
    goalPos.copy(goalTarget).add(front ? new THREE.Vector3(0,-distance,0)
      : new THREE.Vector3(0,-distance*.42,distance));
  }
  shiftForGuidePanel(goalFov);
  beginTravel(station);
  return true;
}
// 只围住操作点，整箱尺寸仅用来限制最远取景距离。
function focusWiring(points){
  if(!followDemo('board'))return;
  const valid=(points??[]).filter(Boolean);
  if(!valid.length||!hardware?.focusBounds)return focusStation('board');
  const box=new THREE.Box3().setFromPoints(valid);
  const center=box.getCenter(new THREE.Vector3());
  const size=box.getSize(new THREE.Vector3());
  const board=hardware.focusBounds.getSize(new THREE.Vector3());
  goalFov=baseFov();
  const vertical=Math.tan(THREE.MathUtils.degToRad(goalFov/2)),horizontal=vertical*camera.aspect;
  const fullBoardDistance=Math.max(board.x/(2*horizontal),board.y/(2*vertical))*1.28;
  const introWiring=guide?.step?.wiringReady!==undefined;
  const spanX=Math.max(size.x+(introWiring?4:12),22),spanY=Math.max(size.y+10,15);
  let distance=THREE.MathUtils.clamp(Math.max(spanX/(2*horizontal),spanY/(2*vertical))*1.22,16,fullBoardDistance);
  if(introWiring){
    // Fit the endpoints and their cue rings between the toolbar and the task panel.
    const top=courseNavigation.getBoundingClientRect().bottom,bottom=guide.bottomClearance;
    const available=Math.max(1,innerHeight-top-bottom-2*26);
    const fitHeight=size.y*innerHeight/(2*vertical*available);
    distance=Math.min(fullBoardDistance,Math.max(distance,fitHeight));
    center.y-=distance*vertical*(bottom-top)/innerHeight;
  }
  goalTarget.copy(center);
  goalPos.copy(center).add(new THREE.Vector3(0,-distance*.30,distance));
  shiftForGuidePanel(goalFov);
  beginTravel('board');
  return true;
}
function focusReport(){
 if(!report)return;
 
 goalFov=baseFov();
 goalTarget.copy(report.surface.position);
 const vertical=Math.tan(THREE.MathUtils.degToRad(goalFov/2));
 const distance=Math.max(report.height/(2*vertical),report.width/(2*vertical*camera.aspect))*1.12;
 goalPos.copy(goalTarget).add(new THREE.Vector3(0,-distance*.16,distance));
 shiftForGuidePanel(goalFov);
 beginTravel('record');
}
function goHome(instant=false){
  goalPos.copy(homePos);goalTarget.copy(homeTarget);goalFov=baseFov();
  beginTravel(null,{instant,teach:!instant});
}
function setRay(e){const r=canvasRect;mouseX=e.clientX;mouseY=e.clientY;pointer.set((e.clientX-r.left)/r.width*2-1,-((e.clientY-r.top)/r.height)*2+1);raycaster.setFromCamera(pointer,camera)}
const manualDirection=new THREE.Vector3();
const manualSpherical=new THREE.Spherical();
function rotate(dx,dy){
  if(!dx&&!dy)return;
  manualView();
  // Keep goalFov so a smooth wheel zoom continues while the user orbits.
  const base=dampActive?manualGoalTarget:target;
  manualDirection.copy(base).sub(camera.position);
  manualSpherical.setFromCartesianCoords(manualDirection.x,manualDirection.z,manualDirection.y);
  const sensitivity=.0021*Math.sqrt(camera.fov/38)*viewSettings.orbit;
  manualSpherical.theta+=dx*sensitivity;
  manualSpherical.phi=THREE.MathUtils.clamp(manualSpherical.phi+dy*sensitivity,.07,Math.PI-.16);
  manualDirection.setFromSpherical(manualSpherical);
  manualGoalTarget.set(manualDirection.x,manualDirection.z,manualDirection.y).add(camera.position);
  goalTarget.copy(manualGoalTarget);
  if(viewSettings.damping&&!reducedMotion.matches){
    dampActive=true;
  }else{
    dampActive=false;
    target.copy(manualGoalTarget);
    placeCamera();
  }
  updateBackgroundVisibility();
  redraw();
  tutorialEvent('camera');
}
const tablePlane=new THREE.Plane(new THREE.Vector3(0,0,1),-.24);
const tablePoint=new THREE.Vector3();
const tablePick={userData:{station:'bench'}};
function isVisible(mesh){
 for(let node=mesh;node;node=node.parent)if(!node.visible)return false;
 return true;
}
function screenPixels(worldSize,depth){
 return worldSize*canvasRect.height*camera.projectionMatrix.elements[5]/(2*depth);
}
function hitScene(){
 const tool=hardware?.chipHolder;
 // A carried holder owns the canvas click, including rays through its meshes.
 if(tool?.active&&!leads?.held&&!hardware.patchHeld)return {type:'chip',target:tool};
 let sceneHit=null;
 for(const meshes of stationMeshes.values()){
   const hit=raycaster.intersectObjects(meshes,false).find(entry=>isVisible(entry.object));
   if(hit && (!sceneHit || hit.distance<sceneHit.distance))sceneHit=hit;
 }
 if(raycaster.ray.intersectPlane(tablePlane,tablePoint)
    && Math.abs(tablePoint.x)<=95 && Math.abs(tablePoint.y)<=46){
   const distance=raycaster.ray.origin.distanceTo(tablePoint);
   if(!sceneHit || distance<sceneHit.distance)sceneHit={distance,object:tablePick};
 }
 const limit=(sceneHit?.distance??Infinity)+.55;
 const sceneStation=sceneHit&&stationOf(sceneHit.object);
 const paper=report&&raycaster.intersectObject(report.surface,false).find(entry=>isVisible(entry.object));
 const rh=research&&raycaster.intersectObjects(research.targets,true).find(entry=>isVisible(entry.object));
 const leadHit=leads?.pickHit(raycaster);
 if(guide?.step?.id==='intro:wiringView'&&!leads.held&&!hardware.patchHeld&&
    (sceneStation==='board'||leadHit?.id==='genTip'))return {type:'scene',hit:sceneHit,sceneHit,station:'board',sceneStation};
 const dh=devices&&raycaster.intersectObjects(devices.targets,true).find(({object})=>
   isVisible(object.userData.pickOnly?object.parent:object));
 const physical=sceneHit&&devices?.hit(sceneHit.object);
 if(hardware?.patchHeld)patchLimit=limit;
 const trackPatch=hardware?.patchHeld||sceneStation==='board'||
   (hardware?.focusBounds&&raycaster.ray.intersectsBox(hardware.focusBounds));
 let patch=trackPatch&&!leads?.held&&hardware?.board&&isVisible(hardware.board)?hardware.pickPatch?.(raycaster.ray,limit):null;
 // The socket tolerance is 0.39 world units. Keep the full-box click usable
 // while distant jacks are too small for deliberate selection.
 if(patch&&!hardware.patchHeld&&screenPixels(.39,patch.distance)<6)patch=null;
 // At a shared jack, the hole centre starts a jumper and the probe body picks up the probe.
 const starting=patch?.action==='start';
 const stacked=starting&&(patch.offset<.17||raycaster.ray.distanceToPoint(patch.port.pos)<.17);
 const attachedLead=starting&&leadHit?.distance<=limit&&state.leads?.[leadHit.id]===patch.port.id;
 const otherDistance=Math.min(leadHit?.distance??Infinity,dh?.distance??Infinity,paper?.distance??Infinity,rh?.distance??Infinity);
 if(patch&&(hardware.patchHeld||(!physical&&(stacked||(!attachedLead&&patch.distance<=otherDistance)))))
   return {type:'patch',target:patch,sceneHit};
 if(physical&&(!leadHit||sceneHit.distance<leadHit.distance))return {type:'device',target:physical,sceneHit,sceneStation};
 const lead=leadHit&&leadHit.distance<=limit?leadHit:null,device=dh&&dh.distance<=limit?{target:devices.hit(dh.object),distance:dh.distance}:null;
 if(paper&&paper.distance<=limit&&!lead&&(!device||paper.distance<device.distance))return {type:'report',intersection:paper,sceneHit};
 if(rh&&rh.distance<=limit&&(!lead||rh.distance<lead.distance)&&(!device||rh.distance<device.distance))return {type:'research',target:research.hit(rh.object),intersection:rh,sceneHit};
 if(lead&&(!device||lead.distance<=device.distance))return {type:'lead',id:lead.id,sceneHit,sceneStation};
 if(device?.target)return {type:'device',target:device.target,sceneHit,sceneStation};
 if(sceneStation==='board'&&tool&&!leads?.held&&!hardware.patchHeld&&tool.describe(raycaster.ray)){
   return {type:'chip',target:tool,sceneHit,sceneStation};
 }
 return {type:'scene',hit:sceneHit,sceneHit,station:sceneStation,sceneStation};
}
function describe(hit){
 if(guide?.step?.id==='intro:wiringView')return '';
 if(hit.type==='chip')return hit.target.describe(raycaster.ray);
 if(hit.type==='patch'||hardware?.patchHeld)return hardware.describePatch(hit.target);
 if(leads?.held){const name=leads.info[leads.held]?.name||'导线';return leads.candidate?`${name} → ${leads.candidateLabel||pointNames[leads.candidate]||leads.candidate} · 点击连接`:`${name} · 移至测点点击放下 · Esc 取消`}
 if(hit.type==='lead')return `${leads.info[hit.id]?.name||'导线'} · 点击拿起或拔出`;
 if(hit.type==='report')return '实验记录表 · 点击填写';
 if(hit.station==='task')return '实验讲义 · 点击阅读';
 if(hit.type==='research')return '实验记录本 · 点击阅读';
 if(hit.type==='device')return controlTip(hit.target,true);
 if(hit.station==='lamp')return '工作台灯 · 点击开关';
 if((hit.station==='board'&&guide?.step?.wiringReady)||nearInstrument(hit.station))return '';
 return names[hit.station]?`${names[hit.station]} · 点击靠近`:'';
}
let pendingHover=null;
let hoverTarget=null;
const noHit={intersectObjects:()=>[]};
let shiftHeld=false;
function clearPointer(clearKeys=false){
 const pressed=down;
 down=null;pendingHover=null;moving=false;hoverTarget=null;hoverControl=null;
 if(pressed?.pointerId!=null&&canvas.hasPointerCapture(pressed.pointerId))canvas.releasePointerCapture(pressed.pointerId);
 if(pressed?.device)devices?.cancel();
 if(clearKeys){keys.clear();shiftHeld=false;}
 patchLimit=0;
 if(dampActive){dampActive=false;target.copy(manualGoalTarget);goalTarget.copy(target);placeCamera();}
 devices?.hover(null);leads?.hover(noHit);showTip('');
 canvas.style.cursor='default';redraw();
}
function updateHover(){
 if(!pendingHover)return;
 if(guide?.demoLocked){pendingHover=null;return;}
 setRay(pendingHover);
 pendingHover=null;
 if(leads?.held){showTip(describe({}));return;}
 const hit=hitScene();
 hoverControl=hit.type==='device'?hit.target:null;
 const id=hoverControl?.key ?? (hit.type==='lead'?hit.id:null);
 if(id!==hoverTarget){
   hoverTarget=id;devices?.hover(hoverControl);
   leads?.hover(hit.type==='lead'?raycaster:noHit);
   redraw();
 }
 canvas.style.cursor=hardware?.patchHeld?'crosshair':
   (id||hit.type==='patch'||hit.type==='chip'||hit.type==='report'||hit.type==='research'||names[hit.station]||hit.station==='lamp')?'pointer':'default';
 showTip(describe(hit),hoverControl);
}
window.addEventListener('contextmenu',event=>{
  if(!playing||transitioning||inputBlocked()||!course?.guided||!guide||guide.drawerOpen||document.querySelector('dialog[open]'))return;
  const {target}=event;
  if(target?.closest?.('input, textarea, select, [contenteditable="true"], .scope-wave-card'))return;
  event.preventDefault();
  const visible=guide.toggleHints();
  show(visible?'已开启详细引导提示 · 右键可随时关闭':'已关闭详细提示（仅保留步骤清单）· 右键恢复',2600);
  tutorialEvent('hints');
});
canvas.addEventListener('pointerdown',event=>{
 if(!playing||inputBlocked()||!leads||down||event.button!==0||document.querySelector('dialog[open]'))return;
 const demoOrbit=Boolean(guide?.demoLocked);
 feedback.unlock();
 if(!demoOrbit)setRay(event);
 const hit=!demoOrbit&&!leads.held?hitScene():null;
 const device=hit?.type==='device'&&!hardware?.patchHeld?hit.target:null;
 const orbit=demoOrbit||!hit||hit.type==='scene';
  down={x:event.clientX,y:event.clientY,pointerId:event.pointerId,hit,orbit,demoOrbit,device};
  pendingHover=null;
  lastX=event.clientX;lastY=event.clientY;moving=false;
  try{canvas.setPointerCapture(event.pointerId);}catch{}
  if(!orbit){
    freezeView();
    if(device)devices.press(device,device.kind==='dial'?dialPointerOffset(device,event):undefined);
    redraw();
  }
  requestFrame();
});
function isOrbiting(){
  return !!(down?.orbit&&moving);
}
canvas.addEventListener('pointermove',event=>{
  if(!playing||!leads||(down&&down.pointerId!==event.pointerId))return;
  if(down){
    if(Math.hypot(event.clientX-down.x,event.clientY-down.y)>3)moving=true;
    const dx=event.clientX-lastX,dy=event.clientY-lastY;
    if(moving||down.orbit){lastX=event.clientX;lastY=event.clientY;}
    if(moving){
      if(down.orbit){
        rotate(dx,dy);showTip('');return;
      }
      if(guide?.demoLocked)return;
      if(down.device){if(down.device.kind==='dial'){
        setRay(event);
        clearTimeout(show.timer);hint.classList.add('hidden');
        devices.drag(down.device,dx,dy);showControlTip(down.device);redraw();
      }return;}
    }
  }
  pendingHover=event;
  requestFrame();
});
canvas.addEventListener('pointerup',event=>{
 if(inputBlocked()||down?.pointerId!==event.pointerId||event.button!==0)return;
 const pressed=down,wasMoving=moving||Math.hypot(event.clientX-down.x,event.clientY-down.y)>3;
 down=null;moving=false;redraw();setRay(event);
 if(pressed.demoOrbit||guide?.demoLocked)return;
 if(pressed.device && wasMoving){
   const hit=hitScene();
   devices.hover(hit.type==='device'?hit.target:null);
   devices.cancel();
   pendingHover=event;
   return;
 }
 if(wasMoving){pendingHover=event;requestFrame();return;}
 const hit=hitScene();
 if(hardware?.patchHeld||pressed.hit?.type==='patch'){
   const initial=pressed.hit?.target;
   if(hit.type==='patch'&&hit.target.action===initial?.action&&hit.target.port===initial.port&&hit.target.wire===initial.wire){
     hardware.patch(hit.target);
     guide?.refresh?.();
     pendingHover=event;
   }
   return;
 }
 if(pressed.hit?.type==='chip'){
   if(hit.type==='chip'&&hit.target===pressed.hit.target)hit.target.press(raycaster.ray);
   pendingHover=event;
   return;
 }
 if(leads.held){
   if(guide?.step?.id==='intro:wiringView'){
     if(hit.sceneStation==='board')focusStation('board');
     return;
   }
   if(!hit.sceneHit||['board','bench'].includes(hit.sceneStation)){
     leads.press(raycaster);
   } else show('请移到实验板上的测点',2000);
   return;
 }
 if(pressed.device){
   devices.hover(hit.type==='device'?hit.target:null);
   if(hit.type==='device'&&hit.target.key===pressed.device.key){
     if(devices.release(pressed.device))tutorialEvent('control');
     showControlTip(pressed.device);
   }
   else devices.cancel();
 } else if(pressed.hit?.type==='report'&&hit.type==='report'){
   report.open();
 } else if(pressed.hit?.type==='research'&&hit.type==='research')research.press(hit.target,hit.intersection);
 else if(pressed.hit?.type==='lead'&&hit.type==='lead'&&pressed.hit.id===hit.id){
   leads.press(raycaster);
   show('移动导线到测点，点击连接',2200);
 }else if(pressed.hit?.type==='scene'&&hit.type==='scene'&&pressed.hit.station===hit.station){
   if(hit.station==='lamp')toggleLamp();
   else focusStation(hit.station);
 }
 pendingHover=event;
});
function cancelPointerCapture(event){
 if(down?.pointerId===event.pointerId)clearPointer();
}
canvas.addEventListener('pointercancel',cancelPointerCapture);
canvas.addEventListener('lostpointercapture',cancelPointerCapture);
canvas.addEventListener('pointerleave',()=>{if(!down)clearPointer(false);});
window.addEventListener('blur',()=>clearPointer(true));
canvas.addEventListener('webglcontextlost',event=>{
 event.preventDefault();
 benchPainted=false;
 error.textContent='显卡渲染连接中断，正在等待浏览器恢复。';
 syncSampling();
 window.dispatchEvent(new Event('lab:context-lost'));
 if(startupCheck&&course&&!inputBlocked())document.title='实验 '+course.id+' 显卡连接中断 · '+adapter;
});
canvas.addEventListener('webglcontextrestored',()=>{error.textContent='';renderer.shadowMap.needsUpdate=true;redraw();syncSampling();window.dispatchEvent(new Event('lab:context-restored'));});
canvas.addEventListener('wheel',event=>{
  event.preventDefault();
  if(!playing||inputBlocked()||(down&&!down.orbit)||document.querySelector('dialog[open]'))return;
  if(!event.deltaY)return;
  manualView();
  if(dampActive)freezeView();
  setRay(event);
  const scale=event.deltaMode===1?16:event.deltaMode===2?canvas.clientHeight:1;
  const wheel=THREE.MathUtils.clamp(event.deltaY*scale,-240,240);
  const magnification=Math.exp(wheel*.00125*viewSettings.zoom);
  const halfAngle=Math.atan(Math.tan(THREE.MathUtils.degToRad(goalFov/2))*magnification);
  const next=THREE.MathUtils.clamp(THREE.MathUtils.radToDeg(halfAngle)*2,10,65);
  if(Math.abs(next-goalFov)<.001)return;
  goalFov=next;
  redraw();
  tutorialEvent('camera');
},{passive:false});
const arrowKeys=['ArrowUp','ArrowRight','ArrowDown','ArrowLeft'];
window.addEventListener('keydown',event=>{
  if(!playing||transitioning||inputBlocked()||event.defaultPrevented||event.isComposing||event.altKey)return;
  const key=shortcutKey(event);
  if(!key||document.querySelector('dialog:modal'))return;
  const reader=document.querySelector('.original-reader[open]');
  if(reader){
    if(key==='Escape'&&!event.repeat){event.preventDefault();reader.close();}
    return;
  }
  if(document.querySelector('dialog[open]')||guide?.drawerOpen)return;
  if(key==='Escape'){
    if(event.repeat)return;
    event.preventDefault();
    if(guide?.demoLocked)guide.stopDemo();
    else if(schematic?.cancelDrag())return;
    else if(hardware?.chipHolder?.active){
      if(down)clearPointer(true);
      hardware.chipHolder.cancel();
    }else if(down)clearPointer(true);
    else if(leads?.held)leads.cancel();
    else if(hardware?.patchHeld)hardware.cancelPatch();
    else if(waveformCard&&!waveformCard.element.hidden)waveformCard.close();
    else if(schematic?.visible)schematic.close();
    else if(travel||dampActive||Math.abs(goalFov-camera.fov)>.001)freezeView();
    showTip('');redraw();
    return;
  }
  if(event.target.closest?.('input,textarea,select,[contenteditable]'))return;
  if(key===shortcuts.undo){
    if(canUndoWiring()){
      event.preventDefault();
      if(!event.repeat)undoWiring();
    }
    return;
  }
  if(key===shortcuts.overview){
    event.preventDefault();
    if(!event.repeat)returnToOverview();
    return;
  }
  if(key===shortcuts.help||key===shortcuts.mute){
    event.preventDefault();
    if(event.repeat)return;
    if(key===shortcuts.help)document.getElementById('controls-help').click();
    else show(feedback.toggleMute()?'声音已关闭':'声音已开启',1600);
    return;
  }
  if(!guide?.demoLocked&&(key===shortcuts.report||key===shortcuts.handout)){
    event.preventDefault();
    if(!event.repeat){
      if(key===shortcuts.report)report?.open();
      else openTask?.();
    }
    return;
  }
  if(!guide?.demoLocked&&key===shortcuts.schematic){
    event.preventDefault();
    if(!event.repeat)schematic?.toggle();
    return;
  }
  if(schematic?.contains(event.target))return;
  shiftHeld=!!event.shiftKey;
  const isArrow=arrowKeys.includes(key);
  if(isArrow&&!guide?.demoLocked){
    if(event.target.closest?.('.lab-guide'))return;
    updateHover();
    if(hoverControl&&!keys.has(key)){
      event.preventDefault();
      if(down||(event.repeat&&hoverControl.kind!=='dial'))return;
      if(devices.step(hoverControl,['ArrowUp','ArrowRight'].includes(key)?1:-1))tutorialEvent('control');
      showControlTip(hoverControl);
      redraw();
      return;
    }
  }
  if(!isArrow&&!movement.some(action=>shortcuts[action]===key))return;
  event.preventDefault();
  if(event.repeat||keys.has(key))return;
  keys.add(key);
  // A short tap can finish before the first animation frame, whose dt is zero.
  if(moveWithKeys(1/60)){placeCamera();redraw();}
  requestFrame();
});
window.addEventListener('keyup',event=>{
  shiftHeld=!!event.shiftKey;
  if(keys.delete(shortcutKey({key:event.key,code:event.code})))requestFrame();
},true);
document.addEventListener('focusin',event=>{
  if(event.target.closest?.('dialog,input,textarea,select,[contenteditable]')){
    keys.clear();
    shiftHeld=false;
  }
});
window.addEventListener('resize',()=>{
  camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();
  renderer.setPixelRatio(qualityPixelRatio());renderer.setSize(innerWidth,innerHeight);
  measureCanvas();updateBackgroundVisibility(true);
  if(tipText&&!down){showTip('');pendingHover={clientX:mouseX,clientY:mouseY};}
  redraw();
});
document.addEventListener('close',()=>{redraw();syncSampling();},true);
document.addEventListener('visibilitychange',()=>{
  syncSampling();
  if(document.hidden){
    if(rafId){cancelAnimationFrame(rafId);rafId=0;}
    clearPointer(true);
    keys.clear();
    down=null;
    pendingHover=null;
    moving=false;
  }else{
    lastFrameTime=0;
    measureCanvas();
    redraw();
  }
});

const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
let workbenchPromise, roomPromise, caseModel, positive, negative;
const courseNavigation=document.getElementById('course-nav');
courseNavigation.querySelector('#nav-handout').addEventListener('click',()=>{
  if(!guide?.demoLocked&&!document.querySelector('dialog[open]'))openTask?.();
});
courseNavigation.querySelector('#nav-report').addEventListener('click',()=>{
  if(!guide?.demoLocked&&!document.querySelector('dialog[open]'))report?.open();
});
function initViewSettings(){
  const button=document.getElementById('lab-settings');
  if(!button||document.getElementById('lab-settings-dialog'))return;
  const dialog=document.createElement('dialog');
  dialog.id='lab-settings-dialog';dialog.className='lab-settings lab-dialog';
  dialog.setAttribute('aria-label','实验台设置');
  dialog.innerHTML=`<section class="lab-settings-card">
    <header class="lab-settings-head"><h2>${icon('settings',{size:20})} 实验台设置</h2><button type="button" class="lab-btn lab-btn--ghost lab-btn--sm lab-btn--icon lab-settings-close" aria-label="关闭设置">${icon('x')}</button></header>
    <div class="lab-segmented lab-settings-pages" role="group" aria-label="设置分类">
      <button type="button" class="lab-segmented__item" aria-pressed="true" aria-controls="settings-view" data-settings-page="view">视角与画质</button>
      <button type="button" class="lab-segmented__item" aria-pressed="false" aria-controls="settings-shortcuts" data-settings-page="shortcuts">快捷键</button>
    </div>
    <div id="settings-view">
    <div class="lab-dialog__group">
      <div class="lab-dialog__row">
        <div class="lab-settings-row"><span><strong>画质档位</strong><small>自动匹配硬件。中、低档在特写时隐藏背景。</small></span><output data-quality-out>自动 · 高画质</output></div>
        <div class="lab-settings-seg lab-segmented" role="group" aria-label="画质档位" data-quality-group>
          <button type="button" class="lab-segmented__item" data-quality-tier="auto">自动</button>
          <button type="button" class="lab-segmented__item" data-quality-tier="high">高</button>
          <button type="button" class="lab-segmented__item" data-quality-tier="medium">中</button>
          <button type="button" class="lab-segmented__item" data-quality-tier="low">低</button>
        </div>
      </div>
      <label class="lab-settings-row lab-dialog__row"><span><strong>视角微阻尼</strong><small>为拖动环视加入缓冲</small></span><input class="lab-settings-toggle lab-switch" type="checkbox" data-damping aria-label="视角微阻尼"></label>
    </div>
    <div class="lab-dialog__group">
      <div class="lab-dialog__row">
        <label class="lab-settings-row" for="lab-orbit-range"><strong>拖动环视灵敏度</strong><output data-orbit-out>1.00×</output></label>
        <input id="lab-orbit-range" class="lab-settings-range lab-range" type="range" data-orbit min="40" max="250" step="5" value="${Math.round(viewSettings.orbit*100)}">
        <div class="lab-settings-scale"><span>慢 0.40×</span><span>标准 1.00×</span><span>快 2.50×</span></div>
      </div>
      <div class="lab-dialog__row">
        <label class="lab-settings-row" for="lab-zoom-range"><strong>滚轮缩放灵敏度</strong><output data-zoom-out>1.00×</output></label>
        <input id="lab-zoom-range" class="lab-settings-range lab-range" type="range" data-zoom min="50" max="200" step="5" value="${Math.round(viewSettings.zoom*100)}">
        <div class="lab-settings-scale"><span>慢 0.50×</span><span>标准 1.00×</span><span>快 2.00×</span></div>
      </div>
    </div>
    </div>
    <div id="settings-shortcuts" hidden></div>
    <footer class="lab-settings-foot lab-dialog__footer"><button type="button" class="lab-settings-reset lab-btn lab-btn--ghost lab-btn--md">${icon('rotate-ccw')} 恢复默认</button><button type="button" class="lab-settings-done lab-btn lab-btn--primary lab-btn--md">完成</button></footer>
  </section>`;
  document.body.append(dialog);
  const orbit=dialog.querySelector('[data-orbit]'),zoom=dialog.querySelector('[data-zoom]');
  const orbitOut=dialog.querySelector('[data-orbit-out]'),zoomOut=dialog.querySelector('[data-zoom-out]');
  const damping=dialog.querySelector('[data-damping]'),qualityOut=dialog.querySelector('[data-quality-out]');
  const qualityButtons=[...dialog.querySelectorAll('[data-quality-tier]')];
  const qualityLabels={high:'高画质',medium:'中画质',low:'低画质'};
  const syncQuality=()=>{
    for(const option of qualityButtons){
      const selected=option.dataset.qualityTier===qualityTier;
      option.classList.toggle('is-active',selected);
      option.setAttribute('aria-pressed',String(selected));
    }
    qualityOut.textContent=(qualityTier==='auto'?'自动 · ':'')+(qualityLabels[resolvedQuality]??resolvedQuality);
  };
  syncQualityUI=syncQuality;
  const syncRange=range=>{
    const fraction=(range.valueAsNumber-Number(range.min))/(Number(range.max)-Number(range.min));
    range.style.setProperty('--range-fill',fraction*100+'%');
  };
  const sync=()=>{
    orbitOut.textContent=viewSettings.orbit.toFixed(2)+'×';
    zoomOut.textContent=viewSettings.zoom.toFixed(2)+'×';
    orbit.value=String(Math.round(viewSettings.orbit*100));
    zoom.value=String(Math.round(viewSettings.zoom*100));
    syncRange(orbit);
    syncRange(zoom);
    damping.checked=viewSettings.damping;
    syncQuality();
  };
  orbit.addEventListener('input',()=>{syncRange(orbit);viewSettings.orbit=THREE.MathUtils.clamp(Number(orbit.value)/100,.4,2.5);orbitOut.textContent=viewSettings.orbit.toFixed(2)+'×';saveViewSettings();});
  zoom.addEventListener('input',()=>{syncRange(zoom);viewSettings.zoom=THREE.MathUtils.clamp(Number(zoom.value)/100,.5,2);zoomOut.textContent=viewSettings.zoom.toFixed(2)+'×';saveViewSettings();});
  for(const option of qualityButtons)option.addEventListener('click',()=>{setQuality(option.dataset.qualityTier);sync();});
  damping.addEventListener('change',()=>{
    viewSettings.damping=damping.checked;saveViewSettings();
    if(!viewSettings.damping&&dampActive){dampActive=false;target.copy(manualGoalTarget);goalTarget.copy(target);placeCamera();redraw();}
  });
  const syncShortcuts=()=>{
    keys.clear();
    for(const [action,id] of Object.entries({overview:'nav-overview',undo:'nav-undo',handout:'nav-handout',schematic:'nav-schematic',report:'nav-report',help:'controls-help'})){
      const item=document.getElementById(id),key=shortcuts[action];
      item.title=actionNames[action]+' ('+key+')';
      item.setAttribute('aria-keyshortcuts',key==='Ctrl+Z'?'Control+z Meta+z':key);
    }
    schematic?.setKey(shortcuts.schematic);
    window.dispatchEvent(new CustomEvent('lab:shortcuts-changed',{detail:{...shortcuts}}));
    guide?.refresh();
  };
  bindShortcutSettings(dialog,shortcuts,syncShortcuts,()=>{
    viewSettings.orbit=1;viewSettings.zoom=1;viewSettings.damping=true;saveViewSettings();setQuality('auto');sync();
  });
  syncShortcuts();
  dialog.querySelector('.lab-settings-close').addEventListener('click',()=>dialog.close());
  dialog.querySelector('.lab-settings-done').addEventListener('click',()=>dialog.close());
  dialog.addEventListener('click',event=>{if(event.target===dialog)dialog.close();});
  dialog.addEventListener('close',()=>button.setAttribute('aria-expanded','false'));
  button.addEventListener('click',()=>{
    sync();
    if(!dialog.open)dialog.showModal();
    button.setAttribute('aria-expanded','true');
  });
  sync();
}
initViewSettings();
const schematicNav=document.getElementById('nav-schematic');
schematicNav.onclick=()=>{if(playing&&!inputBlocked()&&!guide?.demoLocked)schematic?.toggle(schematicNav);};

function releaseLesson(root,disposers,asset){
  root.removeFromParent();
  const meshesToRelease=new Set(),geometries=new Set(),materials=new Set(),textures=new Set();
  root.traverse(node=>{
    if(!node.isMesh)return;
    meshesToRelease.add(node);
    geometries.add(node.geometry);
    for(const material of Array.isArray(node.material)?node.material:[node.material])materials.add(material);
  });
  for(const geometry of geometries)if(!asset?.sharedGeometries.has(geometry))geometry.dispose();
  for(const material of materials){
    if(asset?.sharedMaterials.has(material)||isSharedBakedMaterial(material))continue;
    for(const value of Object.values(material))if(value?.isTexture)textures.add(value);
    material.dispose();
  }
  for(const texture of textures){
    texture.dispose();
    if(typeof ImageBitmap!=='undefined'&&texture.image instanceof ImageBitmap)texture.image.close();
  }
  for(const dispose of disposers)dispose();
  for(const [station,meshes] of stationMeshes){
    const remaining=meshes.filter(mesh=>!meshesToRelease.has(mesh));
    if(remaining.length)stationMeshes.set(station,remaining);
    else stationMeshes.delete(station);
  }
  if(backgroundChunks.length){
    const oldLength=backgroundChunks.length;
    backgroundChunks=backgroundChunks.filter(entry=>!meshesToRelease.has(entry.mesh));
    if(backgroundChunks.length!==oldLength){backgroundVersion++;backgroundVisibilityKey='';}
  }
  renderer.renderLists.dispose();
}

let instruments;
async function prepareWorkbench(){
  const [{scene:bench},nextInstruments]=await Promise.all([
    loader.loadAsync('game/assets/bench.glb'),loadInstruments(loader)
  ]);
  instruments=nextInstruments;
  const groups=new Map();
  model=bench;
  for(const part of [...bench.children]){
    const name=stationOf(part);
    // Strip legacy procedural room parts from bench.glb immediately so old walls/props never flash on first entry.
    if(roomParts.has(name)||instruments[name]){part.removeFromParent();continue;}
    if(name==='board'){
      if(part.name==='board_body'){
        caseModel=new THREE.Group();
        part.traverse(node=>{
          if(node.isMesh&&/Textured case|Satin aluminium/.test(node.material.name))caseModel.add(node.clone());
        });
      }
      part.removeFromParent();continue;
    }
    const pose=modelPlacement(name);
    if(!pose){part.traverse(node=>{if(node.isMesh)node.receiveShadow=true;});continue;}
    let group=groups.get(name);
    if(!group){
      group=new THREE.Group();
      group.name=name+' workbench station';
      group.position.fromArray(pose.origin);
      group.rotation.z=pose.rotation;
      groups.set(name,group);
      bench.add(group);
    }
    group.add(part);
  }
  positive=groups.get('psu');
  negative=positive.clone(true);
  const pose=modelPlacement('negPsu');
  negative.position.fromArray(pose.origin);negative.rotation.z=pose.rotation;
  negative.name='negative workbench station';
  negative.traverse(node=>{
    if(node.userData.station==='psu')node.userData.station='negPsu';
    if(node.userData.gameKey==='voltage')node.userData.gameKey='negativeVoltage';
    if(node.userData.gameKey==='psuOn')node.userData.gameKey='negOn';
  });
  bench.add(negative);
  for(const {group} of Object.values(instruments)){
    bench.add(group);
    registerVisual(group,true);
  }
  for(const group of groups.values())registerVisual(group,true);
  registerVisual(negative,true);
  scene.add(bench);
}

let fallbackDesk=null, roomCorePromise=null, dressingPromise=null;
function ensureFallbackDesk(){
  if(roomReady||fallbackDesk)return;
  const geo=new THREE.PlaneGeometry(240,140);
  const mat=new THREE.MeshStandardMaterial({color:0xdce5ec,roughness:0.72,metalness:0});
  fallbackDesk=new THREE.Mesh(geo,mat);
  fallbackDesk.position.set(0,0,-0.05);
  fallbackDesk.receiveShadow=true;
  fallbackDesk.name='temporary bright desk';
  scene.add(fallbackDesk);
}
function clearFallbackDesk(){
  if(!fallbackDesk)return;
  fallbackDesk.removeFromParent();
  fallbackDesk.geometry.dispose();
  fallbackDesk.material.dispose();
  fallbackDesk=null;
}
function ensureRoomCore(){
  if(roomCorePromise)return roomCorePromise;
  roomCorePromise=loadRoom(loader).then(room=>{
    clearFallbackDesk();
    scene.add(room);
    registerVisual(room,false);
    registerBackground(room);
    registerBakedAsset(room,'ENV_Classroom');
    applyMaterialQuality(resolvedQuality,()=>redraw(),Math.min(4,renderer.capabilities.getMaxAnisotropy?.()||4));
    roomReady=true;
    renderer.shadowMap.needsUpdate=true;
    redraw();
    return room;
  }).catch(error=>{
    console.warn('主教室加载失败，使用明亮桌面兜底',error);
    ensureFallbackDesk();
    roomCorePromise=null;
    return null;
  });
  return roomCorePromise;
}
async function prepareRoom(){
  const attachDressing=prop=>{
    model.add(prop);registerVisual(prop,prop.userData.station==='lamp');registerBackground(prop);
    if(prop.userData.station==='lamp')renderer.shadowMap.needsUpdate=true;
    redraw();
  };
  try{
    await ensureRoomCore();
    if(!dressingPromise){
      dressingPromise=loadDressing(loader,attachDressing).then(()=>{dressingDone=true;redraw();});
    }
    await dressingPromise;
  }catch(error){console.warn('教室陈设加载失败',error);dressingDone=true;}
}

export function setNavigationBlocked(blocked){
  if(blocked)clearPointer(true);
  schematic?.setSuspended(blocked);
}

export function pause(){
  playing=false;
  syncSampling();
  waveformCard?.close();
  schematic?.close(false);
  for(const reader of document.querySelectorAll('.original-reader[open]'))reader.close();
  if(rafId){cancelAnimationFrame(rafId);rafId=0;}
  guide?.stopDemo?.();
  demoCursor.hide();
  guide?.setActive(false);
  clearPointer(true);
  leads?.cancel();
  hardware?.cancelPatch?.();
  hardware?.chipHolder?.cancel();
}

const panelDefaults={genLoad:'High-Z',genOffset:0,genDuty:null,genAmplitudeUnit:'Vpp',
  genFrequencyUnit:'Hz',dmmSocket:'dmmRed',scopePanel:undefined};
export async function enter(nextCourse,onIntroComplete,{transitionId,signal,onCommit}={}){
  signal?.throwIfAborted();
  if(transitioning)throw new Error('上一课正在加载');

  if(lessonRoot&&nextCourse.id===course.id&&nextCourse.mode===course.mode&&nextCourse.guided===course.guided){
    onCommit?.();
    paintSession=createFirstPaint(transitionId,signal);
    benchPainted=false;playing=true;guide?.setActive(true);redraw();syncSampling();
    return paintSession;
  }
  transitioning=true;
  syncSampling();
  const nextRoot=new THREE.Group();
  nextRoot.name='当前实验 · '+nextCourse.id;
  const nextDisposers=[];
  const intro=nextCourse.id==='00';
  const benchCourse=intro?{...nextCourse,id:'01',meter:false,introChip:true}:nextCourse;
  const nextState=Object.assign(BenchSim.initial(),panelDefaults,{
    scopeRunning:true,ch1On:true,ch2On:true,timebase:.0002,scale1:.01,scale2:.5,
    negativeVoltage:12,negOn:false,meterRange:6,tail:'resistor',balance:0,
    bias:50000,load:2400,loop:true,feedback:.5,K1:false,K2:false,patches:{}
  });
  if(nextCourse.id==='01')nextState.vpp=2.263;
  if(intro)Object.assign(nextState,{waveform:'sine',frequency:1000,vpp:1,genOn:false,ch2On:false,scale1:.2,dmmMode:'V',lab00:restoreLab00View({hints:false})});
  if(nextCourse.id==='09')nextState.vpp=1;
  if(nextCourse.dual)Object.assign(nextState.leads,{negMinus:null,negCommon:null});
  if(nextCourse.meter)Object.assign(nextState.leads,{meterTip:null,meterGnd:null});
  let nextHardware, installed=false;
  try {
    if(!workbenchPromise)workbenchPromise=prepareWorkbench().catch(error=>{workbenchPromise=null;throw error;});
    // Start loading the modern ENV_Classroom immediately in parallel with workbench & documents.
    const roomTask=ensureRoomCore();
    const [,documents]=await Promise.all([workbenchPromise,loadCourseDocuments(nextCourse.id,signal)]);
    if(!roomReady){
      await Promise.race([roomTask,new Promise(resolve=>setTimeout(resolve,650))]);
      if(!roomReady)ensureFallbackDesk();
    }
    signal?.throwIfAborted();
    const notify=message=>{
      feedback.play('button');show(message,2800);
      if(hardware===nextHardware&&hardware){
        if(moving&&down?.device?.execute)tutorialEvent('control');
        refresh();
      }
    };
    const args={loader,root:nextRoot,course:benchCourse,caseModel,signal,state:nextState,notify,redraw,onWireEdit:recordWiring,
      sound:kind=>feedback.play(kind),
      onReading:()=>{if(hardware===nextHardware&&hardware)refresh(true);}};
    nextHardware=await (nextCourse.mode==='case'?loadAnalogCase:loadBoard)(args);
    nextDisposers.push(nextHardware.dispose);
    signal?.throwIfAborted();
    const updateMeter=await loadAcMeter({...args,controls:nextHardware.controls,sockets:nextHardware.sockets});
    signal?.throwIfAborted();
    nextHardware.meterFace=updateMeter.face;
    nextHardware.updateMeter=updateMeter;
    nextRoot.updateMatrixWorld(true);
    const boardBounds=new THREE.Box3().setFromObject(nextHardware.board);
    boardBounds.surface=nextHardware.surface??(nextCourse.id==='05'?5.8:2.1);
    boardBounds.supports=nextHardware.supports;
    if(intro)documents.reportSourceUrl=null;
    const nextReport=createOriginalReport({scene:nextRoot,course:nextCourse,redraw,documents,onSave:()=>guide?.reportChanged?.(),
      getSimSnapshot:()=>({captures:guide?.getReferences?.()??{},reportValues:nextReport.snapshotValues()}),
      getScope:()=>({reading:devices.scopeReading(),state:nextState})});
    nextDisposers.push(nextReport.dispose);
    const nextTask=createOriginalHandout(nextCourse,documents);
    const handout=createHandoutOnStand(nextRoot,nextCourse);
    nextDisposers.push(nextTask.dispose);
    const nextDevices=createDevices({scene:nextRoot,controlSource:model,state:nextState,course:benchCourse,extraControls:nextHardware.controls,instruments,redraw,
      onChange:(_state,key)=>{
        if(moving&&down?.device?.key===key)tutorialEvent('control');
        feedback.play((down?.device||hoverControl)?.kind==='dial'?'dial':'button');refresh();
      }});
    nextDisposers.push(nextDevices.disposeHighlights);
    const nextLeads=createLeads({scene:nextRoot,getDmmSocket:()=>nextState.dmmSocket,course:benchCourse,courseTargets:nextHardware.targets,boardBounds,lowPower:()=>resolvedQuality==='low',extraSockets:{...nextHardware.sockets,...instruments.gen.sockets,...instruments.scope.sockets,...instruments.dmm.sockets},

      onWireEdit:recordWiring,onInteraction:()=>guide?.refresh?.(),
      onConnect:(id,point)=>{
        feedback.play(point===null?'unplug':'insert');
        state.leads[id]=point;
        guide?.connected?.(id,point);
        refresh();
      }});

    if(intro){
      for(const [id,port] of Object.entries(lab00Connections(nextHardware.terminal))){
        if(!nextLeads.setConnection(id,port,false))throw new Error('实验 00 预接端点不可用：'+id);
        nextState.leads[id]=port;
      }
    }
    signal?.throwIfAborted();
    onCommit?.();
    clearPointer();
    hardware?.cancelPatch?.();
    if(lessonRoot)releaseLesson(lessonRoot,lessonDisposers,hardware);
    installed=true;
    guide=null;schematic=null;
    wiringHistory=[];
    lessonRoot=nextRoot;lessonDisposers=nextDisposers;
    hardware=nextHardware;course=nextCourse;state=nextState;
    devices=nextDevices;leads=nextLeads;report=nextReport;openTask=nextTask;
    waveformCard?.dispose();
    nearInstruments.clear();
    waveformCard=createWaveformCard({courseId:course.id,report,getState:()=>({reading:devices.scopeReading(),state}),
      onToggle:open=>{guide?.waveformToggled(open);schematic?.waveformChanged(open);}});
    const waveNav=document.getElementById('nav-waveform');
    waveNav.hidden=!waveformCard;
    waveNav.onclick=()=>{if(!guide?.demoLocked)waveformCard?.open();};
    positive.visible=benchCourse.id!=='01';negative.visible=course.mode!=='case'&&!!course.dual;
    scene.add(lessonRoot);
    registerVisual(lessonRoot,true);
    updateCameraObstacles();
    demoStation=demoManualStation=null;
    goHome(true);
    if(course.guided){
      guide=prepareGuide(handout,onIntroComplete);
      const thisGuide=guide;
      nextTask.onClose(event=>{
        if(!event.target.hasAttribute('data-demo-handout'))thisGuide.taskRead?.();
      });
      lessonDisposers.push(thisGuide.dispose);
      guide.setActive(true);
    }
    schematic=createSchematicPanel({course,hardware,nav:schematicNav,read:()=>({state,step:guide?.step}),
      onLayout:()=>guide?.schematicLayoutChanged(),onOpen:()=>{
        if(course.id!=='00'||state.lab00.schematicVisited)return;
        state.lab00.schematicVisited=true;
        guide?.refresh();
      }});
    schematic.setKey(shortcuts.schematic);
    lessonDisposers.push(schematic.dispose);
    error.replaceChildren();
    circuitKey=null;result=null;
    refresh();
    renderer.shadowMap.needsUpdate=true;
    paintSession=createFirstPaint(transitionId,signal);
    benchPainted=false;
    playing=true;
    measureCanvas();
    requestFrame();
    const navBadge=courseNavigation.querySelector('#nav-course-badge');
    const navTitle=courseNavigation.querySelector('#nav-course-title');
    const navMode=courseNavigation.querySelector('#nav-mode-badge');
    navBadge.textContent='LAB '+course.id;
    navTitle.textContent=course.title;
    navMode.textContent=course.guided?'引导模式':'自由模式';
    navMode.classList.toggle('lab-badge--accent',Boolean(course.guided));
    navMode.classList.toggle('lab-badge--neutral',!course.guided);
    courseNavigation.querySelector('#nav-timeline-toggle').hidden=!course.guided;
    if(course.guided&&!intro)show(`点击仪器靠近 · ${shortcuts.up} 上升 · ${shortcuts.down} 下降 · ${shortcuts.report} 记录表 · ${shortcuts.handout} 讲义 · ${shortcuts.schematic} 电路图`,5500);
    else hint.classList.add('hidden');
    if(!roomPromise)roomPromise=prepareRoom();
    const activeRoot=lessonRoot, activeHardware=hardware;
    void roomPromise.then(()=>{
      if(activeRoot!==lessonRoot)return;
      return loadLessonDressing(loader,prop=>{
        if(activeRoot!==lessonRoot){
          releaseLesson(prop,[],null);
          return;
        }
        activeRoot.add(prop);registerVisual(prop,false);registerBackground(prop);redraw();
      },benchCourse);
    }).catch(error=>console.warn('实验陈设加载失败',error));
    return paintSession;
  }catch(error){
    if(installed){
      pause();
      lessonRoot=null;lessonDisposers=[];guide=null;schematic=null;hardware=null;
      waveformCard?.dispose();waveformCard=null;
    }
    releaseLesson(nextRoot,nextDisposers,nextHardware);
    throw error;
  }finally{transitioning=false;syncSampling();}
}


function prepareGuide(handout,onIntroComplete){
  const ports=new Map(hardware.targets.map(port=>[port.id,port]));
  const portLabel=id=>ports.get(id)?.label??id;
  const bounds=new THREE.Box3(),cueRay=new THREE.Raycaster(),direction=new THREE.Vector3();
  const displayNormal=new THREE.Vector3(),displayRotation=new THREE.Quaternion();
  const displayOf=station=>scene.getObjectByName('live display '+station);
  let traceTimer;
  const stationPoint=station=>{
    const meshes=stationMeshes.get(station);
    if(!meshes?.length)return null;
    bounds.makeEmpty();
    for(const mesh of meshes)if(isVisible(mesh))bounds.expandByObject(mesh);
    return bounds.isEmpty()?null:bounds.getCenter(new THREE.Vector3());
  };
  const assist=hardware.setPatch?{
    wiringReady(id,port){
      const wasReady=guide?.step?.wiringReady===true;
      if(travel||leads.connecting)return wasReady;
      const socket=ports.get(port)?.pos;
      if(!socket)return false;
      const distance=camera.position.distanceTo(socket);
      const {width,height}=canvasRect;
      const slack=wasReady?1.08:1;
      // Use the same physical hit radius as the jack picker. Portrait views
      // also need a steeper angle or deliberate zoom to leave the overview.
      if(screenPixels(.39,distance)*slack<Math.min(height/124,width/115))return false;
      if((camera.position.z-socket.z)/distance<.58&&camera.fov>=baseFov()*.86)return false;
      const margin=wasReady?14:18;
      const top=courseNavigation.getBoundingClientRect().bottom+margin;
      const bottom=height-(guide?.bottomClearance??0)-margin;
      const inFrame=point=>{
        if(!point)return false;
        const p=direction.copy(point).project(camera);
        const y=(1-p.y)*height/2;
        return Math.abs(p.z)<1&&Math.abs(p.x)<1-2*margin/width&&y>top&&y<bottom;
      };
      // A held probe follows the pointer, so only the jack needs to stay in view.
      return inFrame(socket)&&(leads.held===id||inFrame(leads.leadPosition(id)));
    },
    showElevation(){
      goalPos.copy(homePos);goalPos.z+=12;
      goalTarget.copy(homeTarget);goalTarget.z+=12;
      goalFov=baseFov();
      beginTravel(null,{teach:false});
    },
    snapshot:({temporary=false}={})=>({state:structuredClone(state),caseState:hardware.snapshotCase(),device:devices.snapshotGuide(),
      wiringHistory:temporary?wiringHistory.slice():undefined,
      view:snapshotView(camera,target),station:travel?null:framedStation}),
    restore(saved,restoreView=false){
      demoStation=demoManualStation=null;
      clearPointer();keys.clear();
      leads.cancel();
      wiringHistory=saved.wiringHistory?.slice()??[];
      // Missing fields in older checkpoints represent the original instrument defaults.
      Object.assign(state,panelDefaults,structuredClone(saved.state),{realCaseRevision:state.realCaseRevision});
      if(course.id==='00'){
        state.lab00=restoreLab00View(saved.state.lab00);
        waveformCard?.close();
        report.close();
      }
      for(const [id,port] of Object.entries(state.leads))leads.setConnection(id,port,false);
      devices.restoreGuide(saved.device);
      hardware.restoreCase(saved.caseState);
      if(restoreView){
        applyView(saved.view,camera,target);
        freezeView();
        framedStation=saved.station;
        placeCamera();
      }
      refresh();
    },
    get busy(){return leads.connecting;},
    get ready(){return hardware.solverReady!==false;},
    get casePower(){return hardware.powered;},
    get settled(){return !travel&&!dampActive&&Math.abs(camera.fov-goalFov)<.02;},
    leadPort:id=>state.leads?.[id]??null,
    wiring:points=>focusWiring(points),
    openSchematic:()=>{schematic?.open();return schematic?.visible;},
    closeSchematic:()=>schematic?.close(false),
    openWaveform:values=>waveformCard?.open(values),
    captureWaveform:()=>waveformCard?.capture(1,'main'),
    practice:key=>devices.practice(key),
    closeWaveform:()=>waveformCard?.close(),
    apply(command,ref){
      switch(command.type){
        case 'lead':return leads.setConnection(command.id,command.port);
        case 'patch':return hardware.setPatch(command.a,command.b,command.connected);
        case 'casePower':return hardware.setPower(command.enabled);
        case 'setting':return devices.setForGuide(command.key,command.value);
        case 'adjust':return devices.step(command.key,command.direction??1);
        case 'device':return devices.step(command.key,command.direction??1);
        case 'chip':return hardware.installChip?.();
        case 'lab00View':
          if(!state.lab00)return false;
          Object.assign(state.lab00,command.stage==='view'?{move:true,up:true,down:true,camera:true,hints:true}:{genFocus:true,scopeFocus:true,overview:true});
          return true;
        default:return false;
      }
    }
  }:null;
  let pulseTimer;
  const assistant=createGuide({
    onNotice(message,meta){
      show(message,4200);
      if(meta?.kind==='report'){
        const button=courseNavigation.querySelector('#nav-report');
        button.classList.add('is-pulse');
        clearTimeout(pulseTimer);
        pulseTimer=setTimeout(()=>button.classList.remove('is-pulse'),1800);
      }
    },
    camera,canvas,report,meterLabelPositions,nearInstrument,task:()=>openTask(),assist,cursor:demoCursor,onFrame:requestFrame,
    onStep:()=>schematic?.refresh(),schematicBounds:()=>schematic?.bounds(),
    lesson:course.id==='00'?createLab00Guide(shortcuts):course.id==='01'?undefined:createCourseGuide(course,{terminal:hardware.terminal,portLabel}),onIntroComplete,
    read:()=>({state,result:devices.measuredResult(),rawResult:result,panel:devices.panel,casePower:hardware.powered,caseSettings:hardware.settings,held:leads.held,patchOrigin:hardware.patchOrigin??null,
      candidate:leads.candidate??hardware.patchTarget??null,framedStation,interacting:!!down?.device,
      equivalent:hardware.equivalent,terminal:hardware.terminal,patchConnected:hardware.hasPatch,
      solverReady:hardware.solverReady,chipPhase:hardware.chipHolder?.phase,
      nextDmmRange:devices.nextDmmRange,deviceState:{dmmHold:state.dmmHold,relativeOn:state.dmmRelativeOn},
      portLabel,wiringReady:assist?.wiringReady,
      leadName:id=>leads.info[id]?.name??'表笔',
      controlLabel:id=>{const control=devices.controls.get(id);const label=control?.label;return typeof label==='function'?label():label??id;}}),
    anchor:ref=>{
      switch(ref.type){
        case 'chip':return hardware.chipAnchor?.()??stationPoint('board');
        case 'port':return ref.patch?hardware.patchAnchor?.(ref.id)??ports.get(ref.id)?.pos:ports.get(ref.id)?.pos;
        case 'lead':return leads.leadPosition(ref.id);
        case 'control':return devices.controls.get(ref.id)?.mesh.getWorldPosition(new THREE.Vector3());
        case 'display':return displayOf(ref.station)?.getWorldPosition(new THREE.Vector3())??
          (ref.station==='millivolt'?hardware.meterFace?.center:null)??stationPoint(ref.station);
        case 'report':return report.surface.position;
        case 'task':return handout.getWorldPosition(new THREE.Vector3());
      }
    },
    visible:(point,ref,detail=false)=>{
      direction.copy(point).sub(camera.position);
      if(ref.type==='display'){
        const screen=displayOf(ref.station);
        const meter=ref.station==='millivolt'?hardware.meterFace:null;
        let height=3;
        if(screen){
          if(!isVisible(screen))return false;
          screen.getWorldQuaternion(displayRotation);
          displayNormal.set(0,0,1).applyQuaternion(displayRotation);
          height=screen.geometry.parameters.height;
        }else if(meter){
          displayNormal.set(Math.sin(meter.heading),-Math.cos(meter.heading),0);
        }
        if((screen||meter)&&displayNormal.dot(direction)>=0)return false;
        if(detail&&screenPixels(height,direction.length())<48)return false;
      }else if(detail&&screenPixels(1,direction.length())<18)return false;
      cueRay.far=direction.length()-.55;
      cueRay.set(camera.position,direction.normalize());
      for(const [station,meshes] of stationMeshes){
        if(station===ref.station||['task','manual','chalk'].includes(station))continue;
        if(cueRay.intersectObjects(meshes,false).some(hit=>isVisible(hit.object)))return false;
      }
      return true;
    },
    onLocate:()=>{demoManualStation=null;},
    focus:station=>{
      if(!followDemo(station))return;
      if(station==='record')return focusReport();
      if(station==='home')return goHome();
      return focusStation(station);
    },
    // 已拔下的表笔/探头可能被放在台面任意位置：DMM 默认停放在表旁时聚焦万用表，
    // 其余位置回到桌前总览，保证“找位置”一次就能看见并拿得起。
    focusLead:(id,station)=>{
      if(state.leads?.[id])return false;
      const p=leads.leadPosition(id);
      if(!p)return false;
      if(id.startsWith('dmm')&&p.z<3.5&&p.x>22&&p.x<54&&p.y>-37&&p.y<0){focusStation('dmm');return true;}
      goHome();return true;
    },
    onTrace:id=>{
      const lineSet=leads;
      clearTimeout(traceTimer);
      lineSet.trace(id);redraw();
      traceTimer=setTimeout(()=>{lineSet.trace(null);redraw();},1750);
    }
  });
  const dispose=assistant.dispose;
  assistant.dispose=()=>{clearTimeout(traceTimer);dispose();};
  return assistant;
}

// Cache the stationary instrument envelopes once per bench, outside the frame loop.
const cameraObstacles=[];
function updateCameraObstacles(){
  cameraObstacles.length=0;
  for(const station of instrumentStations){
    const box=new THREE.Box3();
    for(const mesh of stationMeshes.get(station)??[]){
      if(!mesh.userData.pickOnly&&isVisible(mesh))box.expandByObject(mesh);
    }
    if(!box.isEmpty())cameraObstacles.push(box.expandByScalar(1));
  }
}
function cameraFloor(x,y){
  const deck=hardware?.supports?.[0];
  let height=2.5;
  if(deck&&Math.abs(x-deck.x)<deck.width/2+1&&Math.abs(y-deck.y)<deck.depth/2+1)height=Math.max(height,deck.z+2);
  for(const {min,max} of cameraObstacles){
    if(x>=min.x&&x<=max.x&&y>=min.y&&y<=max.y)height=Math.max(height,max.z);
  }
  return height;
}

function moveWithKeys(dt){
  if(!keys.size||!dt||(down&&!down.orbit))return false;
  const horizontal=Number(keys.has(shortcuts.right)||keys.has('ArrowRight'))-Number(keys.has(shortcuts.left)||keys.has('ArrowLeft'));
  const depth=Number(keys.has(shortcuts.forward)||keys.has('ArrowUp'))-Number(keys.has(shortcuts.back)||keys.has('ArrowDown'));
  const vertical=Number(keys.has(shortcuts.up))-Number(keys.has(shortcuts.down));
  if(!horizontal&&!depth&&!vertical)return false;
  manualView();
  const look=dampActive?manualGoalTarget:target;
  const yaw=Math.atan2(look.x-camera.position.x,look.y-camera.position.y);
  const speed=27*(shiftHeld?2.5:1)*dt/Math.hypot(horizontal,depth,vertical);
  const {x,y,z}=camera.position;
  // A close-up on a narrow screen may start outside the normal walking area.
  // Constrain travel without snapping the other axes back into the area.
  const limit=(value,delta,min,max)=>THREE.MathUtils.clamp(value+delta,Math.min(min,value),Math.max(max,value));
  let nextX=limit(x,speed*(Math.cos(yaw)*horizontal+Math.sin(yaw)*depth),-82,82);
  let nextY=limit(y,speed*(-Math.sin(yaw)*horizontal+Math.cos(yaw)*depth),-120,26);
  const floor=cameraFloor(x,y);
  const nextZ=limit(z,speed*vertical,floor,120);
  const nextFloor=cameraFloor(nextX,nextY);
  if(nextZ<nextFloor&&nextFloor>floor){
    nextX=x;nextY=y;
  }
  const dx=nextX-x,dy=nextY-y,dz=nextZ-z;
  if(!dx&&!dy&&!dz)return false;
  camera.position.set(nextX,nextY,nextZ);
  goalPos.copy(camera.position);
  target.x+=dx;target.y+=dy;target.z+=dz;
  if(dampActive){
    manualGoalTarget.x+=dx;manualGoalTarget.y+=dy;manualGoalTarget.z+=dz;
  }else manualGoalTarget.copy(target);
  goalTarget.copy(manualGoalTarget);
  if(dx||dy)tutorialEvent('move');
  if(dz)tutorialEvent(dz>0?'up':'down');
  return true;
}

function updateCamera(dt){
  let changed=moveWithKeys(dt);
  if(travel){
    const done=travel(dt,camera,target);
    placeCamera();
    if(done){
      goalPos.copy(camera.position);goalTarget.copy(target);goalFov=camera.fov;
      finishTravel();
    }
    return true;
  }
  if(dampActive){
    const k=reducedMotion.matches?1:1-Math.exp(-dt*32);
    target.lerp(manualGoalTarget,k);
    if(target.distanceToSquared(manualGoalTarget)<.0002){target.copy(manualGoalTarget);dampActive=false;}
    changed=true;
  }
  if(Math.abs(goalFov-camera.fov)>.001){
    camera.fov=THREE.MathUtils.lerp(camera.fov,goalFov,reducedMotion.matches?1:1-Math.exp(-dt*17));
    if(Math.abs(goalFov-camera.fov)<.02)camera.fov=goalFov;
    camera.updateProjectionMatrix();
    changed=true;
  }
  if(changed)placeCamera();
  return changed;
}
function moveKeysHeld(){return keys.size>0;}

function frame(now){
  rafId=0;
  if(!playing||document.hidden||gl.isContextLost())return;
  syncUndoButton();
  const dt=lastFrameTime?Math.min(Math.max((now-lastFrameTime)/1000,0),.067):0;
  lastFrameTime=now;
  const movingView=updateCamera(dt);
  const demoActive=demoCursor.tick(now);
  if(hardware?.tick?.(dt))frameDirty=true;
  const patchMoving=hardware?.stepPatch?.(dt)??false;
  if(movingView&&!down)pendingHover={clientX:mouseX,clientY:mouseY};
  if(!travel)updateHover();
  const orbiting=isOrbiting();
  if(!guide?.demoLocked&&!orbiting&&hardware?.patchHeld&&patchLimit>0){
    raycaster.setFromCamera(pointer,camera);
    hardware.movePatch(raycaster.ray,dt,patchLimit);
  }
  const tool=hardware?.chipHolder;
  let toolMoved=false;
  if(!guide?.demoLocked&&!orbiting&&tool?.active){
    raycaster.setFromCamera(pointer,camera);
    toolMoved=tool.update(dt,raycaster.ray);
    if(toolMoved)frameDirty=true;
  }
  const movingLead=leads?.moving??false;
  const heldLead=Boolean(leads?.held);
  const active=frameDirty||movingView||movingLead||heldLead||patchMoving||hardware?.patchMoving||toolMoved||demoActive||dampActive||!!travel||Math.abs(goalFov-camera.fov)>.001||moveKeysHeld();
  if(!active){
    const wants=guide?.frame?.(now,false)??false;
    if(!wants){lastFrameTime=0;return;}
    requestFrame();
    return;
  }
  if(!orbiting)raycaster.setFromCamera(pointer,camera);
  if(movingLead||heldLead)leads.update(dt,orbiting?null:raycaster);
  const movingLeadAfter=leads?.moving??false;
  devices?.flush?.();
  const guideActive=guide?.frame?.(now,true)??false;
  updateBackgroundVisibility();
  renderer.render(scene,camera);
  if(!benchPainted&&leads&&renderer.info.render.calls>0&&!gl.isContextLost()&&
      canvas.width>0&&canvas.height>0&&canvasRect.width>0&&canvasRect.height>0){
    benchPainted=true;
    paintSession?.confirm(paintSession.id);
    window.dispatchEvent(new CustomEvent('benchpainted',{detail:course.id}));

  }
  frameDirty=false;
  const more=toolMoved||movingLeadAfter||leads?.connecting||hardware?.patchMoving||patchMoving||demoActive||dampActive||!!travel||Math.abs(goalFov-camera.fov)>.001||moveKeysHeld()||guideActive;
  if(more)requestFrame();
  else lastFrameTime=0;
}

window.BenchGame={adapter,
  get course(){return course},get state(){return state},get ready(){return playing&&benchPainted},
  get roomReady(){return roomReady},get dressingDone(){return dressingDone},
  get renderInfo(){return renderer.info.render},get gpuMemory(){return {...renderer.info.memory}},
  get focused(){return framedStation},get settled(){return !travel&&!dampActive&&Math.abs(camera.fov-goalFov)<.02},
  get quality(){return resolvedQuality},get qualitySetting(){return qualityTier},
  get contextFallback(){return contextFallback},setQuality,
  setToneMapping(mode){
    if(mode==='neutral')renderer.toneMapping=THREE.NeutralToneMapping;
    else if(mode==='agx')renderer.toneMapping=THREE.AgXToneMapping;
    else return;
    redraw();
  },
  get qualityInfo(){return {tier:qualityTier,resolved:resolvedQuality,reason:qualityTier==='auto'?qualityReason:'manual',contextFallback,dpr:devicePixelRatio,cores:navigator.hardwareConcurrency||0,adapter};},
  refresh,get result(){return result},get report(){return report},focusReport,focus:focusStation,home:goHome,camera,scene,raycaster,viewSettings,
  isViewVisible:ref=>guide?.isViewVisible(ref)??false,
  get model(){return model},get leads(){return leads},get devices(){return devices},get guide(){return guide},get hardware(){return hardware},demoCursor,
  get solverBackend(){return hardware?.solverBackend??'js'},
  setSolverBackend(mode){return hardware?.setSolverBackend?.(mode)??'js'}};
