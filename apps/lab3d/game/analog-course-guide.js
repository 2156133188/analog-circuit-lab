import {opAmpConfigurations,opAmpOffset,supplies} from './analog-case-data.js';

const ground='KIT.GND';
const biGround={dmmBlack:ground};
const traces={ch1Gnd:'GND.2',ch2Gnd:'GND.3',genGnd:'GND.1'};
const meterNames={dmmRed:'万用表红表笔',dmmBlack:'万用表黑表笔',genTip:'函数发生器信号线',
  genGnd:'函数发生器地夹',ch1Tip:'CH1 探头',ch2Tip:'CH2 探头',ch1Gnd:'CH1 地夹',ch2Gnd:'CH2 地夹'};
const scopeReader=result=>[result?.scope?.vpp1,result?.scope?.vpp2];
const meterReader=result=>[result?.dmm];
const recordField=(page,field,value)=>({page,field,value});
const voltsRms=values=>{
  if(!values?.length)return null;
  const samples=values.slice(0,-1);
  const mean=samples.reduce((sum,v)=>sum+v,0)/samples.length;
  return Math.sqrt(samples.reduce((sum,v)=>sum+(v-mean)**2,0)/samples.length);
};
const rmsReader=result=>[voltsRms(result?.scope?.ch1),voltsRms(result?.scope?.ch2)];
const ac=(pin,first,second)=>({...traces,genTip:pin,ch1Tip:first,ch2Tip:second});
const amplifierLeads=ac('KIT.S','KIT.Ui','KIT.Uo');
const differentialLeads=ac('KIT.A','KIT.Uo1','KIT.Uo2');
const load24=[['KIT.Uo','RL24.A'],['KIT.GND','RL24.B']];
const load51=[['KIT.Uo','RL.A'],['KIT.GND','RL.B']];
const rc12=[['RC.P','KIT.RC2'],['RC.C','RC.EXTRA.B']];
const stages={
  '02':[
    ...[['KIT.B','基极'],['KIT.C','集电极'],['KIT.E','发射极']].map(([pin,label])=>({
      title:'表 2-1 · 测'+label+'对地电压',phase:'静态工作点',
      leads:{...biGround,dmmRed:pin},read:meterReader,unit:'V',
      record:reading=>[recordField(0,16+(['KIT.B','KIT.C','KIT.E'].indexOf(pin)),reading[0])],
      hint:'按讲义用 RP₁ 调整静态工作点，万用表接 C—E 时应约为 6 V。再测 B、C、E 对地电压。'
    })),
    ...[[30,1,2],[50,4,5],[70,6,7]].map(([input,outputField,gainField])=>({
      title:'表 2-2 · 空载 Ui='+input+' mV',phase:'电压增益',leads:amplifierLeads,
      amplitude:input/1000*2*Math.SQRT2,read:rmsReader,
      record:reading=>[recordField(1,outputField,reading[1]),recordField(1,gainField,reading[1]/reading[0])],
      hint:'保持空载，分别把输入有效值调到 '+input+' mV，比较 CH1、CH2 的有效值，观察输出反相，并用 Uo/Ui 求增益。'
    })),
    ...[[2.4,2.4,load24,8],[2.4,5.1,load51,12],[1.2,5.1,[...rc12,...load51],16],[1.2,2.4,[...rc12,...load24],20]]
      .map(([rc,rl,patches,field])=>({title:'表 2-3 · Rc '+rc+' kΩ / RL '+rl+' kΩ',phase:'电阻与负载',
        leads:amplifierLeads,patches,amplitude:.07*2*Math.SQRT2,read:rmsReader,
        record:reading=>[recordField(1,field,reading[0]*1000),recordField(1,field+1,reading[1]),
          recordField(1,field+2,reading[1]/reading[0])],
        hint:'保持 Ui=70 mV，测 Ui、Uo 有效值。Rc=1.2 kΩ 时，通过两根跳线并入补充电阻。'})),
    {title:'表 2-4 · 测串联电阻两侧',phase:'输入与输出电阻',leads:ac('KIT.S','RS.S','KIT.Ui'),read:rmsReader,
      amplitude:.07*2*Math.SQRT2,
      record:reading=>{
        const source=reading[0]*1000,input=reading[1]*1000;
        return [recordField(1,24,source),recordField(1,25,input),recordField(1,26,10*input/(source-input))];
      },
      hint:'CH1 测 Us，CH2 测 Ui，计算 Ri = 10 kΩ × Ui / (Us − Ui)。'},
    {title:'表 2-4 · 测负载输出',phase:'输入与输出电阻',leads:amplifierLeads,patches:load24,read:rmsReader,
      amplitude:.07*2*Math.SQRT2,
      record:(reading,data)=>{
        const unloaded=data.captures?.['measure:5']?.[1];
        const loaded=reading[1];
        return [recordField(1,28,unloaded),recordField(1,29,loaded),recordField(1,30,2.4*(unloaded/loaded-1))];
      },
      hint:'记下 UoL，再与空载 Uo 比较，计算 Ro = RL × (Uo/UoL − 1)。'},
    {title:'表 2-5 · 观察削顶',phase:'输出失真',leads:amplifierLeads,amplitude:8,read:scopeReader,
      hint:'改变 RP₁ 观察两侧削顶，再用万用表记录该工作点的 B、C、E。'}
  ],
  '05':[
    ...[['KIT.B1','B₁'],['KIT.E1','E₁'],['KIT.Uo1','C₁'],['KIT.B2','B₂'],['KIT.E2','E₂'],['KIT.Uo2','C₂'],['KIT.RE','尾电阻']]
      .map(([pin,label],index)=>({title:'表 5-1 · 测 '+label,phase:'调零与静态工作点',
        leads:{dmmBlack:pin==='KIT.RE'?'KIT.VEE':ground,dmmRed:pin},read:meterReader,unit:'V',
        record:reading=>[recordField(1,({0:1,1:2,2:0,3:4,4:5,5:3,6:6}[index]),reading[0])],
        patches:[['KIT.A',ground],['KIT.B',ground]],hint:'将 A、B 接地，用 RP 调零后测各点电压。尾电阻需测两端压差。'})),
    ...['resistor','current'].flatMap(tail=>['差模','共模'].map(mode=>{
      const config=tail==='resistor'?(mode==='差模'?0:1):(mode==='差模'?2:3);
      const inputRms=mode==='差模'?.05:1;
      return ({
      title:'表 5-2 · '+(tail==='resistor'?'尾电阻':'恒流源')+' / '+mode,phase:tail==='resistor'?'测差模与共模':'比较恒流源',
      leads:mode==='差模'?{...differentialLeads,genGnd:'KIT.B'}:differentialLeads,
      patches:mode==='共模'?[['KIT.A','KIT.B']]:[],
      wave:'sine',frequency:1000,amplitude:inputRms*2*Math.SQRT2,inputRms,
      read:rmsReader,tail,hint:mode==='差模'
        ?'正弦波设为 1 kHz、50 mVrms（约 141.4 mVpp）。发生器信号端接 A、地端接 B，测量输入和两路输出的有效值及相位。'
        :'先短接 A、B。正弦波设为 1 kHz、1 Vrms（约 2.83 Vpp），发生器地端接电路地，测量输入和两路输出的有效值及相位。',
      record:reading=>[recordField(1,10+config,inputRms*1000),recordField(1,14+config,reading[0]),recordField(1,18+config,reading[1])]
    });
    }))
  ],
  '08':[
    ...[['inverting','表 8-1 · 反相比例',[[-.2,0],[.5,0]],0],
      ['noninverting','表 8-2 · 同相比例',[[-.2,0],[.5,0]],12],
      ['sum','表 8-3 · 反相加法',[[.3,.2],[-.3,.2]],24],
      ['difference','表 8-4 · 减法',[[1,.5],[.2,-.2]],36]].flatMap(([mode,title,rows,tableBase])=>
      rows.flatMap(([dc1,dc2],row)=>[['KIT.NON','U+',3],['KIT.INV','U−',4],['KIT.Uo','Uo',5]].map(([pin,label,column])=>({
        title:title+'（'+dc1+' V'+(dc2?', '+dc2+' V':'')+'）测 '+label,phase:title,
        patches:opAmpConfigurations[mode],leads:{...biGround,dmmRed:pin},dc1,dc2,read:meterReader,unit:'V',
        record:reading=>[recordField(1,tableBase+row*6+column,reading[0])],
        hint:'用箱内直流可调源设置输入，万用表红表笔依次测 3 脚 U+、2 脚 U− 和 6 脚 Uo。'
      })))),
    {title:'图 8-6 · 积分波形',phase:'积分与微分',patches:opAmpConfigurations.integral,
      leads:ac('KIT.AC','KIT.AC','KIT.Uo'),wave:'square',frequency:100,amplitude:6,read:scopeReader,
      hint:'按讲义设为 100 Hz 方波、3 V 幅值（按发生器 Vpp 显示设为 6 Vpp）。按 K1/K2 的实验顺序调零、复位并观察输入与积分输出波形。'},
    {title:'图 8-7 · 微分波形',phase:'积分与微分',patches:opAmpConfigurations.differential,
      leads:ac('KIT.AC','KIT.AC','KIT.Uo'),wave:'sine',frequency:1000,amplitude:2*Math.SQRT2*.5,read:scopeReader,
      hint:'按讲义设为 1 kHz、500 mVrms 正弦波（约 1.414 Vpp），观察输入与微分输出波形。'}
  ]
};
const control=(id,station='board')=>({type:'control',id,station});
const task={id:'task',phase:1,title:'打开实验讲义',text:'对照原理图与报告，找到模电箱上本实验的分区。',
  anchor:{type:'task',station:'task'},action:'task'};

export function createAnalogCourseGuide(course){
  const recipes=stages[course.id];
  const phases=['读讲义',...new Set(recipes.map(recipe=>recipe.phase)),'填写报告'];
  const keyOf=([a,b])=>[a,b].sort().join('/');
  const allPairs=[...new Map(recipes.flatMap(r=>r.patches??[]).map(pair=>[keyOf(pair),pair])).values()];
  function recipeSteps(recipe,index,data){
    const {state={},caseSettings={},casePower,terminal=id=>id,portLabel=id=>id,
      patchConnected=()=>false,equivalent=(a,b)=>a===b,result,held}=data;
    const acOn=!!recipe.leads.genTip, prefix='measure:'+index, phase=phases.indexOf(recipe.phase)+1;
    const steps=[];
    function add(id,title,text,anchor,complete,extra={}){
      steps.push({id:prefix+':'+id,title,text,anchor,phase,complete,...extra});
    }
    function setting(id,title,station,key,value,controlId=key,tolerance=0){
      const complete=tolerance?Math.abs(state[key]-value)<tolerance:state[key]===value;
      add(id,title,title+'。',control(controlId,station),complete,{automation:{type:'setting',key,value}});
    }
    function patch([a,b],connected){
      const first=terminal(a),second=terminal(b),left=portLabel(first),right=portLabel(second);
      const title=(connected?'接通 ':'拆下 ')+left+' ↔ '+right;
      const instruction=connected
        ?'点击 '+left+' 插入第一端，拖着悬空接头移到 '+right+'，等孔位亮起后点击接入。已有跳线时可叠插。'
        :'找到 '+left+' 与 '+right+' 之间的跳线，点击任一端的彩色接头外壳拔出。';
      add((connected?'on:':'off:')+keyOf([a,b]),title,instruction,
        {type:'port',id:first,station:'board',patch:true},patchConnected(a,b)===connected,
        {automation:{type:'patch',a,b,connected},secondary:{type:'port',id:second,station:'board',patch:true}});
    }
    const expectedPairs=new Set((recipe.patches??[]).map(keyOf));
    const remove=allPairs.filter(pair=>!expectedPairs.has(keyOf(pair)));
    const setup=[...(supplies[course.id]??[]),...(course.id==='08'?opAmpOffset:[]),...(recipe.patches??[])];
    const rewiring=setup.some(([a,b])=>!patchConnected(a,b))||remove.some(([a,b])=>patchConnected(a,b))||
      (course.id==='05'&&(caseSettings.tail??'resistor')!==(recipe.tail??'resistor'))||(course.id==='08'&&!caseSettings.chip);
    add('off','关闭总电源','改接箱面之前先关闭总电源。',control('case:POWER'),!casePower||!rewiring,
      {automation:{type:'casePower',enabled:false}});
    if(course.id==='08'){
      add('chip','把 µA741 装进第二组 8P','从实验箱旁拿起芯片夹，夹取 µA741 并移到第二组 8P 插座。缺口会自动对齐，插入后把夹具放回架上。',
        {type:'port',id:terminal('KIT.INV'),station:'board'},caseSettings.chip===true,{automation:{type:'chip'}});
    }
    remove.forEach(pair=>patch(pair,false));
    setup.forEach(pair=>patch(pair,true));
    if(course.id==='05'){
      const mode=recipe.tail??'resistor';
      add('tail','选择'+(mode==='current'?'恒流源':'尾电阻'),'用差动放大区的 K 开关切换支路。',control('case:DIFF.TAIL'),
        (caseSettings.tail??'resistor')===mode,{automation:{type:'device',key:'case:DIFF.TAIL'}});
    }
    add('power','打开总电源','确认箱面供电跳线已经接好，再开启总电源。',control('case:POWER'),casePower,
      {automation:{type:'casePower',enabled:true}});
    if(!acOn)setting('gen-off','关闭函数发生器输出','gen','genOn',false);
    for(const [id,name] of Object.entries(meterNames)){
      const target=recipe.leads[id], current=state.leads?.[id]??null;
      const physical=target?terminal(target):null;
      const instrument=id.startsWith('gen')?'gen':id.startsWith('ch')?'scope':'dmm';
      if(!target){
        add('unplug:'+id,'拔下'+name,'断开这根测量线，避免影响本次读数。',
          {type:'lead',id,station:'board'},!current,{automation:{type:'lead',id,port:null}});
        continue;
      }
      const label=portLabel(physical), inHand=held===id;
      add('lead:'+id,name+'接 '+label,'拿起'+name+'，接到 '+label+'。',
        inHand?{type:'port',id:physical,station:'board'}:{type:'lead',id,station:current?'board':'home'},
        !!current&&equivalent(current,physical),{automation:{type:'lead',id,port:physical},
          expected:{lead:id,port:physical,physical:true},secondary:{type:'port',id:physical,station:'board'},
          aim:inHand,portName:label,detail:'在'+({gen:'函数发生器',scope:'示波器',dmm:'万用表'}[instrument])+'上读取本次结果。'});
    }
    if(acOn){
      const wave=recipe.wave??'sine';
      setting('wave','选择'+({sine:'正弦波',square:'方波',triangle:'三角波'}[wave]),'gen','waveform',wave);
      const frequency=recipe.frequency??1000,amplitude=recipe.amplitude??.05;
      setting('freq','设置 '+frequency+' Hz','gen','frequency',frequency,'genFreq',frequency*.005);
      setting('amplitude','设置 '+amplitude+' Vpp','gen','vpp',amplitude,'vpp',.006);
      setting('out','开启 MAIN 输出','gen','genOn',true);
      setting('ch1','开启 CH1','scope','ch1On',true,'ch1');
      setting('ch2','开启 CH2','scope','ch2On',true,'ch2');
      setting('run','开启示波器采集','scope','scopeRunning',true,'run');
    }else{
      setting('dmm','切换万用表直流电压档','dmm','dmmMode','V');
    }
    for(const [id,key,value] of [['DC.1','dc1',recipe.dc1],['DC.2','dc2',recipe.dc2]]){
      if(value===undefined)continue;
      const current=caseSettings[key]??0;
      add(id,'将 '+(id==='DC.1'?'直流可调 1':'直流可调 2')+' 调到 '+value+' V',
        '转动箱面对应旋钮，鼠标悬停可查看当前设定。',control('case:'+id),Math.abs(current-value)<.025,
        {automation:{type:'adjust',key:'case:'+id,direction:Math.sign(value-current)}});
    }
    const reading=recipe.read(result), valid=reading.every(Number.isFinite)&&!result?.fault;
    const record=valid?(typeof recipe.record==='function'?recipe.record(reading,data):recipe.record??[]):[];
    const actual=valid?' 实测 '+reading.map(v=>Number(v.toPrecision(5))).join(' / ')+' '+(recipe.unit??(recipe.read===scopeReader?'Vpp':'Vrms'))+'。':'';
    add('capture',recipe.title,result?.fault??recipe.hint+actual,{type:'display',station:acOn?'scope':'dmm'},false,
      {action:valid?'capture':undefined,reading,key:prefix,record,waiting:!valid,alert:!!result?.fault});
    return steps;
  }
  const final={id:'report',phase:phases.length,title:'填写实验记录表',
    text:'把每组实测读数及波形写入实验记录表，并完成分析题。',anchor:{type:'report',station:'record'},action:'openReport'};
  const list=[task,...recipes.flatMap((recipe,i)=>recipeSteps(recipe,i,{})),final];
  const order=new Map(list.map((step,i)=>[step.id,i]));
  return {id:course.id,mode:course.mode,title:'实验 '+course.id+' · 操作时间线',phases,
    timeline:list.map(step=>[step.id,step.title,step.text,step.anchor.station,step.anchor,step.phase]),
    timelineIndex:step=>order.get(step.id)??0,
    getStep(data){
      if(!data.taken)return task;
      const index=recipes.findIndex((_,i)=>!data.captures['measure:'+i]);
      if(index<0)return final;
      return recipeSteps(recipes[index],index,data).find(step=>!step.complete);
    }};
}
