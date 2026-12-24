/** Legacy face coordinates are in centimetres, Z-up. New centres come from the v03 classroom assembly. */
const placements={
  psu:{pivot:[-28.2,19.5],center:[-54.6,23.2,.1],heading:13,turned:0},
  negPsu:{pivot:[-28.2,19.5],center:[55.5,24.8,.1],heading:13,turned:-22},
  gen:{pivot:[-3,28.22],center:[-18.5,26.7,.1],heading:3,turned:2},
  scope:{pivot:[28,20],center:[22.5,24.3,.1],heading:-13,turned:6},
  board:{pivot:[-5,-12.4],center:[-7.2,-16.4,1],heading:0,turned:0},
  dmm:{pivot:[33,-17.6],center:[35.8,-18.8,.1],heading:0,turned:0}
};

const radians=degrees=>degrees*Math.PI/180;
function convert(source,target,point,angle){
  const [x,y,z]=point;
  const dx=x-source[0],dy=y-source[1];
  const c=Math.cos(angle),s=Math.sin(angle);
  return [target[0]+c*dx-s*dy,target[1]+s*dx+c*dy,z+(target[2]??0)-(source[2]??0)];
}
export function stationAngle(station){
  const pose=placements[station];
  return pose?radians(pose.heading+pose.turned):0;
}
export function worldPoint(station, point){
  const pose=placements[station];
  return pose?convert(pose.pivot,pose.center,point,stationAngle(station)):[...point];
}
export function localPoint(station, point){
  const pose=placements[station];
  return pose?convert(pose.center,pose.pivot,point,-stationAngle(station)):[...point];
}
// Allocation-free variants for hot physics loops: write into a reusable array.
function convertInto(source,target,px,py,pz,angle,out){
  const dx=px-source[0],dy=py-source[1];
  const c=Math.cos(angle),s=Math.sin(angle);
  out[0]=target[0]+c*dx-s*dy;
  out[1]=target[1]+s*dx+c*dy;
  out[2]=pz+(target[2]??0)-(source[2]??0);
  return out;
}
export function worldPointInto(station,px,py,pz,out){
  const pose=placements[station];
  if(!pose){out[0]=px;out[1]=py;out[2]=pz;return out;}
  return convertInto(pose.pivot,pose.center,px,py,pz,stationAngle(station),out);
}
export function localPointInto(station,px,py,pz,out){
  const pose=placements[station];
  if(!pose){out[0]=px;out[1]=py;out[2]=pz;return out;}
  return convertInto(pose.center,pose.pivot,px,py,pz,-stationAngle(station),out);
}
export function modelPlacement(station){
  const pose=placements[station];
  if(!pose)return null;
  const rotation=radians(pose.turned);
  return {rotation,origin:convert(pose.pivot,pose.center,[0,0,0],rotation)};
}
