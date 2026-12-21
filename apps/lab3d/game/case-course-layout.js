// The course schematic supplies quantities and nets. Every exposed endpoint is an
// existing hole in panel.json. These allocations are for the simulator workbench.
export function caseCourseLayout(course,panel,kit){
  const assigned=new Map([['gnd','GND.1']]);
  if(course==='01')for(const [net,pin] of Object.entries({in:'UA.1',A:'TIE.1',B:'TIE.2',1:'TIE.3',2:'TIE.4',3:'TIE.5'}))assigned.set(net,pin);
  if(course==='08')for(const [net,pin] of Object.entries({vcc:'UQ.7',vee:'UQ.4',inv:'UQ.2',non:'UQ.3',out:'UQ.6'}))assigned.set(net,pin);
  const family=course==='08'?['AUXROW1','AUXROW2','TIE','DISC','UD','UI']:['AUXROW1','AUXROW2','TIE','DISC','UC','UD','UI'];
  const reserved=new Set(assigned.values());
  const pool=family.flatMap(prefix=>panel.ports.filter(port=>port.id.startsWith(prefix+'.')).map(port=>port.id)).filter(id=>!reserved.has(id));
  const oldPorts=new Map(kit.ports.map(port=>[port.id,port.net||port.id]));
  const netFor=name=>oldPorts.get('KIT.'+name)??name;
  const parts=kit.components.map(part=>({...part,nets:part.terminals.split('|').map(netFor)}));
  const nets=new Set([...parts.flatMap(part=>part.nets),...oldPorts.values()]);
  for(const net of nets){
    if(assigned.has(net))continue;
    const pin=pool.shift();
    if(!pin)throw new Error('实验 '+course+' 缺少可用箱面接点');
    assigned.set(net,pin);
  }
  const coursePort=id=>assigned.get(oldPorts.get(id))??id;
  return {coursePort,parts,assigned,bindings:[...assigned].map(([net,pin])=>[pin,net])};
}

