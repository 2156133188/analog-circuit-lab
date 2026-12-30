export function createConductors(physical,pairs=[]){
  const parent=new Map();
  function find(net){
    if(parent.has(net))parent.set(net,find(parent.get(net)));
    return parent.get(net)??net;
  }
  function connect(a,b){
    a=find(a);b=find(b);
    if(!a||!b||a===b)return;
    if(b==='gnd')parent.set(a,b);else parent.set(b,a);
  }
  for(const [a,b] of pairs)connect(physical(a),physical(b));
  return {find,node:id=>find(physical(id)??id)};
}

export const resetContact=['RESET.A','RESET.B'];
export function analogConductors(ports,terminal,patches,reset){
  const nets=new Map(ports.map(port=>[port.id,port.net]));
  return createConductors(id=>nets.get(terminal(id)),reset?[...patches,resetContact]:patches);
}
