// IDs come from Blender's rectified panel coordinates (geometry.json).
const pin=(x,y,style='J')=>style+x+'.'+y;
const clip=(x,y)=>pin(x,y,'E');
const probe=(x,y)=>pin(x,y,'T');
export const rails={plus:pin(613,758),minus:pin(489,758),
  plus5:pin(304,758),minus5:pin(427,758),dc1:pin(134,758),dc2:pin(242,758)};
const grounds=[pin(188,758),pin(188,795),pin(366,758),pin(366,795),pin(551,758),pin(551,795)];
export const supplies={'02':[['SUP.+12','KIT.VCC']], '05':[['SUP.+12','KIT.VCC'],['SUP.-12','KIT.VEE']],
  '08':[['SUP.+12','KIT.VCC'],['SUP.-12','KIT.VEE']], '09':[['SUP.+12','KIT.VCC']]};
const shared={'SUP.+12':rails.plus,'SUP.-12':rails.minus,'GND.1':grounds[2],
  'GND.2':grounds[0],'GND.3':grounds[3],'GND.4':grounds[4]};
const pots=[700,811,922,1034].map((x,i)=>({id:['POT.1K','POT.10K','POT.100K','POT.1M'][i],
  a:pin(x-37,758),w:pin(x,758),b:pin(x+37,758),value:10**(i+3)}));
const passives=[];
function bank(x,right,ys,values){
  ys.forEach((y,i)=>{
    const value=values[i], type=value<1?'C':'R';
    passives.push({a:pin(x,y),b:pin(right,y),value,type});
  });
}
bank(102,148,[534,571,608,644,681,718],[10000,100000,1000,5100,9100,22e-9]);
bank(185,231,[534],[2000]);
bank(266,312,[534],[2000]);
bank(185,232,[681],[10e-6]);
bank(266,313,[681],[100e-6]);
bank(186,249,[718],[240]);
bank(249,313,[718],[240]);
bank(352,399,[534,571,608,644,681,718],[10000,100000,2400,5100,6200,10e-9]);
bank(595,641,[534,571,608,644,681,718],[10000,1000,51,15000,2200,10e-9]);
bank(434,480,[534,681,718],[20000,2700,4700]);
bank(511,557,[534,681,718],[20000,1e6,47e-9]);
bank(690,737,[681,718],[100e-6,1e-9]);
bank(780,827,[681,718],[4.7e-6,1e-9]);
bank(867,914,[534,571,608,645,679],[220e-6,220e-6,.15e-6,33e-6,470e-6]);

const circuits={
  '01':{'KIT.SIG':pin(710,431),'SIGNAL.CH1':clip(693,445),'SIGNAL.METER':clip(710,451),
    'KIT.COM':grounds[2],'KIT.A':pin(1125,417),'KIT.B':pin(1179,417),
    'KIT.1':pin(1014,722),'KIT.2':pin(1005,685),'KIT.3':pin(1061,685)},
  '02':{'KIT.VCC':pin(266,48),'KIT.GND':pin(103,232),'KIT.S':pin(103,147),
    'KIT.Ui':probe(181,147),'KIT.B':probe(221,147),'KIT.C':probe(266,122),'KIT.E':clip(283,171),
    'KIT.Uo':pin(329,147),'KIT.RC2':pin(1125,496),'RC.EXTRA.B':pin(1179,496),
    'RL.A':pin(102,644),'RL.B':pin(148,644),'RL24.A':pin(352,608),'RL24.B':pin(399,608),
    'RS.S':probe(128,147),'RC.P':clip(252,77),'RC.C':clip(252,100)},
  '05':{'KIT.VCC':pin(497,281),'KIT.VEE':pin(497,502),'KIT.GND':pin(412,420),
    'KIT.A':pin(349,371),'KIT.B':pin(349,471),'KIT.Uo1':pin(455,334),'KIT.Uo2':pin(536,334),
    'KIT.B1':'L441.371','KIT.B2':'L550.371','KIT.E1':'L455.382','KIT.E2':'L536.382','KIT.RE':'L466.475'},
  '08':{'KIT.VCC':pin(478,571),'KIT.VEE':pin(552,648),'KIT.GND':grounds[2],
    'KIT.Ui1':rails.dc1,'KIT.Ui2':rails.dc2,'KIT.AC':pin(738,416),
    'KIT.INV':pin(478,648),'KIT.NON':pin(515,648),'KIT.Uo':pin(515,571),
    'NULL.1':pin(441,648),'NULL.5':pin(552,571),
    'INR1.A':pin(352,534),'INR1.B':pin(399,534),'INR2.A':pin(595,534),'INR2.B':pin(641,534),
    'FB.A':pin(352,571),'FB.B':pin(399,571),
    'IN100.A':pin(102,571),'IN100.B':pin(148,571),'MATCH2.A':pin(102,571),'MATCH2.B':pin(148,571),
    'MATCH91.A':pin(102,681),'MATCH91.B':pin(148,681),'MATCH62.A':pin(352,681),'MATCH62.B':pin(399,681),
    'INTEGRAL.GA':pin(352,571),'INTEGRAL.GB':pin(399,571),
    'INT.A':pin(511,681),'INT.B':pin(557,681),'INTC.A':pin(867,608),'INTC.B':pin(914,608),
    'DIFFC.A':pin(1125,459),'DIFFC.B':pin(1179,459),'RESET.A':pin(1127,811),'RESET.B':pin(1172,811),
    'NULL.A':pin(885,758),'NULL.W':pin(922,758),'NULL.B':pin(959,758)},
  '09':{'KIT.VCC':pin(832,66),'KIT.GND':pin(865,212),'KIT.C':pin(865,154),
    'KIT.A':pin(594,154),'KIT.B':pin(654,154),'KIT.SER':clip(579,85),
    'KIT.F':clip(627,194),'KIT.Ra':pin(352,571),'KIT.Rb':pin(399,571),
    'KIT.Ra2':pin(102,571),'KIT.Rb2':pin(148,571),
    'KIT.Ca':pin(595,718),'KIT.Cb':pin(641,718),
    'KIT.Ca2':pin(352,718),'KIT.Cb2':pin(399,718),
    'KIT.B1':clip(687,133),'KIT.C1':'L716.145','KIT.E1':probe(716,194),
    'KIT.B2':clip(752,110),'KIT.C2':probe(811,124),'KIT.E2':'L800.157',
    'C3.A':clip(579,111),'C3.B':clip(579,128),'C4.A':clip(589,197),'C4.B':clip(589,213)}
};
const names={
  '01':{'KIT.SIG':'分立器件区 · 上接线孔','SIGNAL.CH1':'分立器件区 · 并联小孔（左）',
    'SIGNAL.METER':'分立器件区 · 并联小孔（下）','KIT.A':'二极管 A','KIT.B':'二极管 K',
    'KIT.1':'三极管 E','KIT.2':'三极管 B','KIT.3':'三极管 C'},
  '02':{'KIT.VCC':'单管区 +UCC','KIT.GND':'单管区地','KIT.S':'单管区信号输入',
    'KIT.Ui':'单管区 Ui','KIT.B':'V₁ 基极 B','KIT.C':'V₁ 集电极 C','KIT.E':'V₁ 发射极 E',
    'KIT.Uo':'单管区输出 Uo','RS.S':'单管区 Us','RC.P':'Rc₁ 上端小孔','RC.C':'Rc₁ 下端小孔'},
  '05':{'KIT.VCC':'差动区 +12 V','KIT.VEE':'差动区 −12 V','KIT.GND':'差动区 0 V',
    'KIT.A':'差动输入 A','KIT.B':'差动输入 B','KIT.Uo1':'差动输出 Uo1','KIT.Uo2':'差动输出 Uo2',
    'KIT.B1':'V₁ 基极引脚','KIT.B2':'V₂ 基极引脚','KIT.E1':'V₁ 发射极引脚','KIT.E2':'V₂ 发射极引脚',
    'KIT.RE':'尾电阻上端'},
  '08':{'KIT.VCC':'第二组 8P · 7（V+）','KIT.VEE':'第二组 8P · 4（V−）',
    'KIT.INV':'第二组 8P · 2（−）','KIT.NON':'第二组 8P · 3（+）',
    'KIT.Uo':'第二组 8P · 6（输出）','NULL.1':'第二组 8P · 1（调零）','NULL.5':'第二组 8P · 5（调零）',
    'KIT.Ui1':'直流可调 1','KIT.Ui2':'直流可调 2','KIT.AC':'分立区 · 交流信号接点'},
  '09':{'KIT.VCC':'振荡区 +UCC','KIT.GND':'振荡区 D（地）','KIT.A':'振荡区 A','KIT.B':'振荡区 B',
    'KIT.C':'振荡区 C（Uo）','KIT.SER':'R₁ / C₁ 串联接点','KIT.F':'Rₚ / Rf 接点',
    'KIT.Ra':'100 kΩ #1 电阻左端','KIT.Rb':'100 kΩ #1 电阻右端',
    'KIT.Ra2':'100 kΩ #2 电阻左端','KIT.Rb2':'100 kΩ #2 电阻右端',
    'KIT.Ca':'0.01 μF #1 电容左端','KIT.Cb':'0.01 μF #1 电容右端',
    'KIT.Ca2':'0.01 μF #2 电容左端','KIT.Cb2':'0.01 μF #2 电容右端',
    'KIT.B1':'V₁ 基极 B₁','KIT.C1':'V₁ 集电极引脚 C₁','KIT.E1':'V₁ 发射极 E₁',
    'KIT.B2':'V₂ 基极 B₂','KIT.C2':'V₂ 集电极 C₂','KIT.E2':'V₂ 发射极引脚 E₂',
    'C3.A':'C₁ 上端','C3.B':'C₁ 下端','C4.A':'C₂ 上端','C4.B':'C₂ 下端'}
};
const zoneNames=['','单管/两级放大','RC 振荡','OTL','射极跟随','差动','整流与稳压','话筒与扬声器',
  '分立器件','第一组阻容','第二组阻容','14P 与阻容','电容与晶闸管','16P 与分立器件','直流电源','电位器','通断开关'];
const railNames={plus:'+12 V',minus:'−12 V',plus5:'+5 V',minus5:'−5 V',dc1:'直流可调 1',dc2:'直流可调 2'};
const groundAliases=[grounds,[pin(103,232),probe(157,232),probe(487,232),pin(522,232),pin(865,212),
  probe(740,252),pin(103,484),pin(316,484),probe(221,484),pin(412,420)]].flat();

export function analogCaseData(course,geometry,kit){
  const lookup={...shared,...circuits[course]};
  const terminal=id=>lookup[id]??id;
  const ports=geometry.ports.map(p=>({...p,net:groundAliases.includes(p.id)?'gnd':p.id,
    label:zoneNames[+p.zone]+' · '+({jack:'插孔',eye:'小接线孔',test:'测试环'}[p.style])}));
  const byId=new Map(ports.map(p=>[p.id,p]));
  // These two clips land on the actual metal transistor legs.
  for(const [x,y] of course==='09'?[[716,145],[800,157]]:course==='05'?[[441,371],[550,371],[455,382],[536,382],[466,475]]:[]){
    const id='L'+x+'.'+y;
    const p={id,net:id,x:(x-640)*.000317,y:.0535,z:(y-441)*.000324,
      zone:course==='05'?'05':'02',style:'test',label:'器件引脚'};
    ports.push(p);byId.set(id,p);
  }
  if(course==='08'){
    port(lookup['DIFFC.A']).label='0.22 µF 样品 · 左端';
    port(lookup['DIFFC.B']).label='0.22 µF 样品 · 右端';
    kit.components.push({ref:'Cdiff',component_type:'film',value:'0.22µF',terminals:'CDIFF_A|CDIFF_B'});
  }
  function port(id){const p=byId.get(id);if(!p)throw new Error('模电箱缺少接点 '+id);return p;}
  for(const id of grounds)port(id).label='箱内公共地';
  for(const [key,id] of Object.entries(rails))port(id).label='箱内 '+railNames[key];
  for(const element of passives){
    const value=element.type==='C'?Number((element.value*1e6).toPrecision(4))+' µF':element.value>=1000?element.value/1000+' kΩ':element.value+' Ω';
    port(element.a).label=value+' · 左端';port(element.b).label=value+' · 右端';
  }
  for(const pot of pots)for(const [pin,label] of [[pot.a,'左端'],[pot.w,'滑端'],[pot.b,'右端']])port(pin).label=pot.id.slice(4)+' 电位器 · '+label;
  for(const [id,label] of Object.entries(names[course]))port(terminal(id)).label=label;
  for(const pair of supplies[course]??[])pair.forEach(id=>port(terminal(id)));
  const bindings=[];
  const bind=(id,net)=>{const p=port(id);bindings.push([id,net]);p.net=net;};
  for(const {id,net} of kit.ports)if(lookup[id])bind(terminal(id),net);
  if(course==='01'){
    for(const id of ['SIGNAL.CH1','SIGNAL.METER'])bind(terminal(id),'in');
  }
  if(course==='02'){
    bind(terminal('RS.S'),'in');
    // 输出插孔 Uo 正上方的测试环与 Uo 同节点：探针钩在测试环上应同样读得到输出。
    bind(probe(329,132),port(terminal('KIT.Uo')).net);
    bind(terminal('RC.P'),'vcc');
    bind(terminal('RC.C'),'c');
    kit.components=kit.components.filter(part=>!['RC2','RL'].includes(part.ref));
    kit.components.push({ref:'RCparallel',component_type:'res',value:'2400',terminals:'RC_EXTRA|RC_EXTRA_B'});
    bind(terminal('RC.EXTRA.B'),'RC_EXTRA_B');
    port(terminal('KIT.RC2')).label='2.4 kΩ 补充电阻 · 左端';
    port(terminal('RC.EXTRA.B')).label='2.4 kΩ 补充电阻 · 右端';
  }
  if(course==='05'){
    kit.components.push({ref:'RE',component_type:'res',value:'10000',terminals:'RE.TOP|VEE'});
  }
  if(course==='08'){
    kit.components=kit.components.filter(part=>part.ref==='Cdiff');
    bind(terminal('DIFFC.A'),'CDIFF_A');bind(terminal('DIFFC.B'),'CDIFF_B');
  }
  if(course==='09'){
    kit.components=kit.components.filter(part=>!['Rparallel','Cparallel'].includes(part.ref));
    bind(terminal('C3.A'),'SER');bind(terminal('C3.B'),'netout');
    bind(terminal('C4.A'),'netout');bind(terminal('C4.B'),'gnd');
    bind(clip(579,62),'out');bind(clip(627,217),'gnd');
    bind(probe(851,124),'out');
  }
  return {ports,terminal,bindings,passives,pots,rails,course,lookup,geometry};
}

export const opAmpOffset=[['NULL.1','NULL.A'],['NULL.5','NULL.B'],['KIT.VEE','NULL.W']];
export const opAmpConfigurations={
  inverting:[['KIT.Ui1','INR1.A'],['INR1.B','KIT.INV'],['KIT.INV','FB.A'],['FB.B','KIT.Uo'],
    ['KIT.NON','MATCH91.A'],['MATCH91.B','KIT.GND']],
  noninverting:[['KIT.GND','INR1.A'],['INR1.B','KIT.INV'],['KIT.INV','FB.A'],['FB.B','KIT.Uo'],
    ['KIT.Ui1','MATCH91.A'],['MATCH91.B','KIT.NON']],
  sum:[['KIT.Ui1','INR1.A'],['INR1.B','KIT.INV'],['KIT.Ui2','INR2.A'],['INR2.B','KIT.INV'],
    ['KIT.INV','FB.A'],['FB.B','KIT.Uo'],['KIT.NON','MATCH62.A'],['MATCH62.B','KIT.GND']],
  difference:[['KIT.Ui1','INR1.A'],['INR1.B','KIT.INV'],['KIT.INV','FB.A'],['FB.B','KIT.Uo'],
    ['KIT.Ui2','INR2.A'],['INR2.B','KIT.NON'],['KIT.NON','MATCH2.A'],['MATCH2.B','KIT.GND']],
  integral:[['KIT.AC','IN100.A'],['IN100.B','KIT.INV'],['KIT.INV','INTC.A'],['INTC.B','KIT.Uo'],
    ['KIT.NON','INTEGRAL.GA'],['INTEGRAL.GB','KIT.GND'],['KIT.INV','INT.A'],['INT.B','KIT.Uo'],
    ['KIT.INV','RESET.A'],['RESET.B','KIT.Uo']],
  differential:[['KIT.AC','DIFFC.A'],['DIFFC.B','KIT.INV'],['KIT.INV','INR1.A'],['INR1.B','KIT.Uo'],['KIT.NON','KIT.GND']]
};
