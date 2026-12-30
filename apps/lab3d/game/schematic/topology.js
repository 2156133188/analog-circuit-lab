import {createConductors} from '../analog-connectivity.js';
import {boardNode} from '../board-assets.js';

export const patchId=(a,b)=>[a,b].sort().join('/');
export function createTopology(courseId,hardware){
  const backend=hardware.schematicBackend??'teaching';
  const ports=new Map(hardware.targets.map(port=>[port.id,port]));
  const aliases=hardware.schematicAliases??{};
  const resolve=id=>{
    if(!id)return null;
    const physical=hardware.terminal?.(id)??id;
    return ports.has(physical)?physical:null;
  };
  const physicalNet=id=>{
    const port=ports.get(resolve(id));
    if(!port)return null;
    return backend==='teaching'?boardNode(courseId,port.id):port.net??port.id;
  };
  const fixedNets=hardware.schematicFixed??[];
  const graph=createConductors(physicalNet,fixedNets);
  const netByPort=new Map([...ports.keys()].map(id=>[id,graph.find(physicalNet(id))]));
  const fixed={resolve,net:id=>netByPort.get(resolve(id))??null};
  // Bare sockets can serve as intermediate junctions. Device terminals and named
  // nets outside the active recipe still constrain shorts into that recipe.
  const protectedNets=new Set([...ports.values()].filter(port=>port.net&&port.net!==port.id)
    .map(port=>fixed.net(port.id)));
  for(const part of hardware.schematicParts??[]){
    for(const id of [part.a,part.b,part.w])if(id)protectedNets.add(fixed.net(id));
  }
  for(const id of Object.values(aliases))protectedNets.add(fixed.net(id));
  protectedNets.delete(null);
  return {courseId,backend,hardware,ports,aliases,fixedNets,fixed,protectedNets,
    parts:hardware.schematicParts??[],instrumentSockets:hardware.sockets??{},supported:backend==='analog-v2'};
}

export function snapshotTopology(topology,state){
  const {hardware,fixed}=topology;
  const saved=hardware.snapshotCase?.();
  const settings=saved?.settings??{power:saved?.power,loop:state.loop,K1:state.K1,K2:state.K2};
  const patches=(saved?.patches??Object.values(state.patches??{})).flatMap(([a,b])=>{
    a=fixed.resolve(a);b=fixed.resolve(b);
    if(!a||!b)return [];
    const id=patchId(a,b);
    return [{a,b,id,source:hardware.schematicDefaults?.has(id)?'default':'player'}];
  });
  const leads=Object.fromEntries(Object.entries(state.leads??{}).map(([key,id])=>[key,fixed.resolve(id)]));
  const {dmmSocket,dmmMode}=state;
  const signature=JSON.stringify([patches.map(({id})=>id).sort(),leads,settings.freeSwitch,
    settings.chip,settings.tail,settings.power,dmmSocket,dmmMode]);
  return {...topology,patches,leads,settings,dmmSocket,dmmMode,signature,revision:state.realCaseRevision};
}
