import {createConductors,resetContact} from '../analog-connectivity.js';
import {dmmHasVoltageSocket} from '../real-case-circuit.js';
import {patchId} from './topology.js';

function assignments(banks){
  let candidates=[{}];
  for(const bank of banks){
    const [first,second]=bank.parts;
    const options=[ [first,second],[second,first] ].flatMap(order=>
      [order[0],[...order[0]].reverse()].flatMap(a=>[order[1],[...order[1]].reverse()].map(b=>[a,b])));
    candidates=candidates.flatMap(candidate=>options.map(roles=>({...candidate,[bank.id]:roles})));
  }
  return candidates;
}

function actualNetwork(snapshot){
  const {fixed,patches}=snapshot;
  const graph=createConductors(fixed.net,patches.map(({a,b})=>[a,b]));
  const working=createConductors(fixed.net,snapshot.settings.freeSwitch
    ?[...patches.map(({a,b})=>[a,b]),resetContact]:patches.map(({a,b})=>[a,b]));
  const adjacency=new Map();
  for(const patch of patches){
    const a=fixed.net(patch.a),b=fixed.net(patch.b);
    if(a===b)continue;
    for(const [from,to] of [[a,b],[b,a]]){
      if(!adjacency.has(from))adjacency.set(from,[]);
      adjacency.get(from).push({to,patch});
    }
  }
  function witness(a,b,playerOnly){
    if(a===b)return [];
    const queue=[{net:a,ids:[]}], visited=new Set([a]);
    for(const {net,ids} of queue)for(const {to,patch} of adjacency.get(net)??[]){
      if(visited.has(to)||playerOnly&&patch.source!=='player')continue;
      const next=[...ids,patch.id];
      if(to===b)return next;
      visited.add(to);queue.push({net:to,ids:next});
    }
    return [];
  }
  return {graph,working,adjacency,witness};
}

function evaluate(stage,snapshot,actual,assignment){
  const {fixed,protectedNets}=snapshot;
  const edges=stage.connections.map(edge=>edge.role?{...edge,
    from:assignment[edge.role.bank][edge.role.index][edge.role.side]}:edge);
  const jumpers=edges.filter(edge=>edge.kind==='jumper'&&!edge.local);
  const target=createConductors(fixed.net,jumpers.map(edge=>[edge.from,edge.to]));
  const expected=new Set(edges.flatMap(edge=>[fixed.net(edge.from),fixed.net(edge.to)]).filter(Boolean));
  const byActual=new Map(), conflicts=new Set();
  for(const net of actual.adjacency.keys()){
    if(!expected.has(net)&&!protectedNets.has(net))continue;
    const root=actual.graph.find(net), partition=target.find(net);
    if(byActual.has(root)&&byActual.get(root)!==partition)conflicts.add(root);
    byActual.set(root,partition);
  }
  const result=new Map();
  const conflicted=net=>conflicts.has(actual.graph.find(net));
  for(const edge of edges){
    const {id,kind,from,to,policy,lead}=edge;
    const a=fixed.net(from),b=fixed.net(to);
    if(!b||conflicted(b))continue;
    if(kind==='lead'){
      if(lead.startsWith('dmm')&&!dmmHasVoltageSocket(snapshot))continue;
      const endpoint=snapshot.leads[lead], node=fixed.net(endpoint);
      if(!node||conflicted(node))continue;
      const correct=policy==='direct'?endpoint===fixed.resolve(to):actual.graph.find(node)===actual.graph.find(b);
      if(correct)result.set(id,{connectionId:id,from:lead,to:endpoint,patches:actual.witness(node,b,false),
        reason:edge.fixture?'fixture':'lead'});
    }else if(kind==='jumper'&&a&&!conflicted(a)){
      if(edge.without&&actual.graph.node(edge.without)===actual.graph.node(from))continue;
      const physicalA=fixed.resolve(from),physicalB=fixed.resolve(to);
      const ids=policy==='direct'?snapshot.patches.filter(p=>p.source==='player'&&p.id===patchId(physicalA,physicalB)).map(p=>p.id)
        :actual.witness(a,b,true);
      if(ids.length)result.set(id,{connectionId:id,from:physicalA,to:physicalB,patches:ids,reason:'committed-patch'});
    }
  }
  for(const {id,from,to,kind,prerequisites} of edges){
    if(kind!=='switch'||!snapshot.settings.freeSwitch||!prerequisites.every(id=>result.has(id)))continue;
    if(actual.working.node(from)===actual.working.node(to))result.set(id,{
      connectionId:id,from:fixed.resolve(from),to:fixed.resolve(to),patches:[],reason:'closed-contact'});
  }
  const complete=stage.banks.reduce((count,bank)=>count+bank.parts.filter((_,i)=>
    result.has(bank.id+'.'+(i+1)+'.a')&&result.has(bank.id+'.'+(i+1)+'.b')).length,0);
  return {result,complete};
}

export function matchConnections(stage,snapshot){
  if(!snapshot.supported)return new Map();
  const actual=actualNetwork(snapshot);
  let best, bestRank=-1;
  for(const assignment of assignments(stage.banks)){
    const {result,complete}=evaluate(stage,snapshot,actual,assignment);
    const rank=complete*(stage.connections.length+1)+result.size;
    if(rank>bestRank){bestRank=rank;best=result;}
    else if(rank===bestRank){for(const id of best.keys())if(!result.has(id))best.delete(id);}
  }
  return best;
}
