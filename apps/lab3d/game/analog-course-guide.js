import {opAmpConfigurations,opAmpOffset,supplies} from './analog-case-data.js';

// 实验 02 信号源 us 经 Rs=10 kΩ 与 Ri≈7.45 kΩ 分压，Ui/US≈0.4268，设幅值时要补偿分压。
const divider02=.4268;
const ground='KIT.GND';
const biGround={dmmBlack:ground};
const traces={ch1Gnd:'GND.2',ch2Gnd:'GND.3',genGnd:'GND.1'};
const meterNames={dmmRed:'万用表红表笔',dmmBlack:'万用表黑表笔',genTip:'函数发生器信号线',
  genGnd:'函数发生器地夹',ch1Tip:'CH1 探头',ch2Tip:'CH2 探头',ch1Gnd:'CH1 地夹',ch2Gnd:'CH2 地夹'};
const scopeReader=result=>[result?.scope?.vpp1,result?.scope?.vpp2];
const meterReader=result=>[result?.dmm];
// Measured values are stored with 4 significant digits (e.g. 8.087, 0.6124, 4.089e-6) so they stay readable in
// narrow report table cells; the grading tolerances are far wider than this rounding.
const recordField=(page,field,value)=>({page,field,value:typeof value==='number'&&Number.isFinite(value)?Number(value.toPrecision(4)):value});
const voltsRms=values=>{
  if(!values?.length)return null;
  const samples=values.slice(0,-1);
  const mean=samples.reduce((sum,v)=>sum+v,0)/samples.length;
  return Math.sqrt(samples.reduce((sum,v)=>sum+(v-mean)**2,0)/samples.length);
};
const rmsReader=result=>[voltsRms(result?.scope?.ch1),voltsRms(result?.scope?.ch2)];
// 05：同时保留两路单端输出、同步相减双端输出和实测输入有效值。
// 单端增益取 Uo1/Ui、Uo2/Ui；双端共模输出必须用同步波形 Vout1−Vout2，
// 不能把同相两路 RMS 直接相加。
export function metrics05(row,nominalRms,common){
  const finite=Number.isFinite(row?.[0])&&Number.isFinite(row?.[1]);
  const ui=Number.isFinite(row?.[3])&&row[3]>0?row[3]:nominalRms;
  const u1=finite?row[0]:0,u2=finite?row[1]:0;
  const udiff=Number.isFinite(row?.[2])?row[2]:finite?(common?Math.abs(u1-u2):u1+u2):0;
  return {ui,u1,u2,udiff,a1:u1/ui,a2:u2/ui,a:udiff/ui};
}
export function kcmr05(diff,common){
  const single=common.a1&&common.a2&&Number.isFinite(diff.a1*diff.a2/(common.a1*common.a2))?
    Math.sqrt(Math.abs((diff.a1/common.a1)*(diff.a2/common.a2))):NaN;
  const ad=Math.abs(diff.a),ac=Math.abs(common.a);
  // 对称模型双端共模输出可能低于数值分辨率；此时改用单端口径给出可说明的 CMRR。
  const value=Number.isFinite(ad)&&Number.isFinite(ac)&&ac>Math.max(1e-9,ad*1e-9)?
    ad/ac:single;
  return {single,double:ac>0?ad/ac:Infinity,value};
}
const rms05=result=>{
  const ch1=result?.scope?.ch1,ch2=result?.scope?.ch2;
  const u1=voltsRms(ch1),u2=voltsRms(ch2);
  const udiff=Array.isArray(ch1)&&Array.isArray(ch2)&&ch1.length===ch2.length&&ch1.length>1?
    voltsRms(ch1.map((value,index)=>value-ch2[index])):null;
  const ui=Number.isFinite(result?.inputRms)?result.inputRms:null;
  return [u1,u2,udiff,ui];
};
const cleanTiny=value=>Number.isFinite(value)&&Math.abs(value)<1e-6?0:value;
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
      amplitude:input/1000*2*Math.SQRT2/divider02,read:rmsReader,
      record:reading=>[recordField(1,outputField,reading[1]),recordField(1,gainField,reading[1]/reading[0])],
      hint:'保持空载，分别把输入有效值调到 '+input+' mV，比较 CH1、CH2 的有效值，观察输出反相，并用 Uo/Ui 求增益。'
    })),
    ...[[2.4,2.4,load24,8],[2.4,5.1,load51,12],[1.2,5.1,[...rc12,...load51],16],[1.2,2.4,[...rc12,...load24],20]]
      .map(([rc,rl,patches,field])=>({title:'表 2-3 · Rc '+rc+' kΩ / RL '+rl+' kΩ',phase:'电阻与负载',
        leads:amplifierLeads,patches,amplitude:.07*2*Math.SQRT2/divider02,read:rmsReader,
        record:reading=>[recordField(1,field,reading[0]*1000),recordField(1,field+1,reading[1]),
          recordField(1,field+2,reading[1]/reading[0])],
        hint:'保持 Ui=70 mV，测 Ui、Uo 有效值。Rc=1.2 kΩ 时，通过两根跳线并入补充电阻。'})),
    {title:'表 2-4 · 测串联电阻两侧',phase:'输入与输出电阻',leads:ac('KIT.S','RS.S','KIT.Ui'),read:rmsReader,
      amplitude:.07*2*Math.SQRT2/divider02,
      record:reading=>{
        const source=reading[0]*1000,input=reading[1]*1000;
        return [recordField(1,24,source),recordField(1,25,input),recordField(1,26,10*input/(source-input))];
      },
      hint:'CH1 测 Us，CH2 测 Ui，计算 Ri = 10 kΩ × Ui / (Us − Ui)。'},
    {title:'表 2-4 · 测负载输出',phase:'输入与输出电阻',leads:amplifierLeads,patches:load24,read:rmsReader,
      amplitude:.07*2*Math.SQRT2/divider02,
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
      read:rms05,readingText:r=>'Ui '+Number(r[3].toPrecision(5))+' Vrms，Uo1 '+Number(r[0].toPrecision(5))+
        ' Vrms，Uo2 '+Number(r[1].toPrecision(5))+' Vrms，Uo(双端同步相减) '+Number(r[2].toPrecision(5))+' Vrms',
      tail,hint:mode==='差模'
        ?'正弦波设为 1 kHz、50 mVrms（约 141.4 mVpp）。发生器信号端接 A、地端接 B，测量输入和两路输出的有效值及相位。'
        :'先短接 A、B。正弦波设为 1 kHz、1 Vrms（约 2.83 Vpp），发生器地端接电路地，测量输入和两路输出的有效值及相位。',
      record:(reading,data)=>{
        const common=mode==='共模',m=metrics05(reading,inputRms,common);
        const fields=[
          recordField(1,10+config,m.ui*1000),recordField(1,14+config,m.u1),
          recordField(1,18+config,m.u2),recordField(1,22+config,cleanTiny(m.udiff)),
          recordField(1,26+config,m.a1),recordField(1,30+config,m.a2),recordField(1,34+config,cleanTiny(m.a))
        ];
        // 实验顺序先差模后共模：差模记录时共模尚未捕获，共模记录时也要能回填同一尾支路的 KCMR。
        const base=config<2?0:2;
        const diffRow=config===base?reading:data?.captures?.['measure:'+(7+base)];
        const commonRow=config===base+1?reading:data?.captures?.['measure:'+(7+base+1)];
        if(diffRow&&commonRow){
          const value=kcmr05(metrics05(diffRow,.05,false),metrics05(commonRow,1,true)).value;
          fields.push(recordField(1,base===0?38:40,cleanTiny(value)));
        }
        return fields;
      }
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
        inHand?{type:'port',id:physical,station:'board'}:{type:'lead',id,station:current?'board':instrument==='dmm'?'dmm':'home'},
        !!current&&equivalent(current,physical),{automation:{type:'lead',id,port:physical},
          expected:{lead:id,port:physical,physical:true},secondary:{type:'port',id:physical,station:'board'},
          aim:inHand,portName:label,detail:'在'+({gen:'函数发生器',scope:'示波器',dmm:'万用表'}[instrument])+'上读取本次结果。'});
    }
    if(acOn){
      const wave=recipe.wave??'sine';
      setting('wave','选择'+({sine:'正弦波',square:'方波',triangle:'三角波'}[wave]),'gen','waveform',wave);
      const frequency=recipe.frequency??1000,amplitude=recipe.amplitude??.05;
      setting('freq','设置 '+frequency+' Hz','gen','frequency',frequency,'genFreq',frequency*.005);
      setting('amplitude','设置 '+Number(amplitude.toFixed(4))+' Vpp','gen','vpp',amplitude,'vpp',.006);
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
    const actual=valid?' 实测 '+(recipe.readingText?recipe.readingText(reading):
      reading.map(v=>Number(v.toPrecision(5))).join(' / ')+' '+(recipe.unit??(recipe.read===scopeReader?'Vpp':'Vrms')))+'。':'';
    add('capture',recipe.title,result?.fault??recipe.hint+actual,{type:'display',station:acOn?'scope':'dmm'},false,
      {action:valid?'capture':undefined,reading,key:prefix,record,waiting:!valid,alert:!!result?.fault});
    return steps;
  }
  const final={id:'report',phase:phases.length,title:'填写实验记录表',
    text:'把每组实测读数及波形写入实验记录表，并完成分析题。',anchor:{type:'report',station:'record'},action:'openReport'};
  const submit={id:'submit',phase:phases.length,title:'提交实验报告',
    text:'核对图、公式、实测数据及课后思考题后提交，系统会按实测与报告逐项核对给分。',anchor:{type:'report',station:'record'},action:'submit'};
  const list=[task,...recipes.flatMap((recipe,i)=>recipeSteps(recipe,i,{})),final,submit];
  const order=new Map(list.map((step,i)=>[step.id,i]));
  const ready=values=>course.id==='02'?reportReady02(values):course.id==='05'?reportReady05(values):course.id==='08'?reportReady08(values):course.id==='09'?true:reportReadyGeneric(values);
  const score=course.id==='02'?scoreExperiment02:course.id==='05'?scoreExperiment05:course.id==='08'?scoreExperiment08:null;
  return {id:course.id,mode:course.mode,title:'实验 '+course.id+' · 操作时间线',phases,
    timeline:list.map(step=>[step.id,step.title,step.text,step.anchor.station,step.anchor,step.phase]),
    timelineIndex:step=>order.get(step.id)??0,
    ...(score?{score}:{}),
    getStep(data){
      if(data.submitted)return {phase:phases.length,id:'done',title:'实验报告已提交',text:'打开报告复核得分与失分项。',anchor:{type:'report',station:'record'},action:'result'};
      if(!data.taken)return task;
      const index=recipes.findIndex((_,i)=>!data.captures['measure:'+i]);
      if(index<0)return (data.skipped?.has('report')||ready(data.values??{}))?submit:final;
      return recipeSteps(recipes[index],index,data).find(step=>!step.complete);
    }};
}

// ---------- 报告核对 ----------
const reportNumber=(values,page,field)=>{
  const raw=values?.[page+':'+field];
  if(raw===undefined||raw===null)return null;
  const text=String(raw).trim().replaceAll(',','').replaceAll('，','');
  if(!text)return null;
  const match=text.match(/^([+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?)\s*(kHz|Hz|mV|V|kΩ|Ω|μA|uA|mA)?$/i);
  if(!match)return null;
  const value=Number(match[1]),unit=(match[2]??'').toLowerCase();
  const scale=unit==='kω'?1000:unit==='mhz'?1e6:unit==='mv'||unit==='μa'||unit==='ua'?.001:1;
  return Number.isFinite(value)?value*scale:null;
};
const reportText=(values,page,field)=>String(values?.[page+':'+field]??'').replace(/\s/g,'');
const near=(value,expected,tolerance)=>Number.isFinite(value)&&Math.abs(value-expected)<=tolerance;
const hasNumber=text=>/[0-9]/.test(text);
const includesAny=(text,terms)=>terms.some(term=>text.includes(term));

function reportReady05(values){
  const numeric=[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,40].map(field=>[1,field]);
  return numeric.every(([page,field])=>reportNumber(values,page,field)!==null)&&
    [3,4,5,6,7,8,9,10].every(field=>reportText(values,0,field).length>0)&&
    Array.isArray(values?.['0:2'])&&values['0:2'].length>0&&reportText(values,1,42).length>0;
}

function reportReady08(values){
  const numeric=[...Array(48).keys()].map(field=>[1,field]);
  return numeric.every(([page,field])=>reportNumber(values,page,field)!==null)&&
    [3,4,5,6,7,8,9].every(field=>reportText(values,0,field).length>0)&&
    Array.isArray(values?.['0:2'])&&values['0:2'].length>0&&
    Array.isArray(values?.['1:48'])&&values['1:48'].length>0&&reportText(values,1,49).length>0;
}

function reportReadyGeneric(values){
  // 05/08：至少所有表格数值格都已填写才允许提交。
  const keys=Object.keys(values||{}).filter(key=>/^\d+:\d+$/.test(key)&&typeof values[key]==='string'&&values[key].trim()!=='');
  return keys.length>=8||Object.values(values||{}).some(Array.isArray);
}

function reportReady02(values){
  const required=[[0,16],[0,17],[0,18],[0,19],[0,20],[0,21],[0,22],[0,23],[0,24],
    [1,1],[1,2],[1,4],[1,5],[1,6],[1,7],[1,8],[1,9],[1,10],[1,12],[1,13],[1,14],
    [1,16],[1,17],[1,18],[1,20],[1,21],[1,22],[1,24],[1,25],[1,26],[1,28],[1,29],[1,30]];
  return required.every(([page,field])=>reportNumber(values,page,field)!==null);
}

function scoreExperiment02({captures,values}){
  const errors=[];let score=0;
  const award=(page,field,points,ok,label)=>{
    if(ok)score+=points;else errors.push({page,field,label});
  };
  const sketchPad=(page,field)=>Array.isArray(values?.[page+':'+field])&&values[page+':'+field].length>0;
  // 一、实验原理（10 分）
  award(0,2,5,sketchPad(0,2),'实验原理 · 电路图');
  const formulas=reportText(values,0,3);
  award(0,3,5,formulas.length>=10&&includesAny(formulas,['β','Au','A_u','放大','rbe'])&&includesAny(formulas,['Ri','R_i','Ro','R_o','输入电阻','输出电阻']),'实验原理 · 公式');
  // 二、预习思考题（18 分，每空 1.5 分）
  const blanks=[
    [4,['正偏','正向','正'],'放大 · 发射结'],
    [5,['反偏','反向','反'],'放大 · 集电结'],
    [6,['正偏','正向','正'],'饱和 · 发射结'],
    [7,['正偏','正向','正'],'饱和 · 集电结'],
    [8,['<','＜','小于'],'饱和 · UCE 与 UBE'],
    [9,['0','零'],'截止 · IB'],
    [10,['0','零'],'截止 · IC'],
    [11,['VCC','UCC','电源电压','12V','12 V'],'截止 · UCE'],
    [12,['反偏','反向','反'],'截止 · 发射结'],
    [13,['反偏','反向','反'],'截止 · 集电结'],
    [14,['饱和'],'Q 过高 · 失真类型'],
    [15,['截止'],'Q 过低 · 失真类型']
  ];
  for(const [field,answers,label] of blanks){
    const text=reportText(values,0,field);
    award(0,field,1.5,text.length>0&&answers.some(answer=>text.includes(answer)),'预习思考题 · '+label);
  }
  // 三、1 表 2-1（18 分）
  const measured=[16,17,18].map(field=>reportNumber(values,0,field));
  const measuredOk=measured.map((value,i)=>near(value,captures['measure:'+i]?.[0]??NaN,Math.max(.03,Math.abs((captures['measure:'+i]?.[0]??0))*.03)));
  ['UBQ','UCQ','UEQ'].forEach((label,i)=>award(0,16+i,3,measuredOk[i],'表 2-1 · '+label+'（测量值）'));
  const [ub,uc,ue]=[captures['measure:0']?.[0],captures['measure:1']?.[0],captures['measure:2']?.[0]];
  const icq=(12-uc)/2.4,ieq=ue/1.1,ibq=(ieq-icq)*1000,beta=icq/(ibq/1000);
  const computed=[
    [19,ub-ue,Math.max(.04,Math.abs(ub-ue)*.05),'表 2-1 · UBEQ'],
    [20,uc-ue,Math.max(.06,Math.abs(uc-ue)*.03),'表 2-1 · UCEQ'],
    [21,icq,Math.max(.03,icq*.04),'表 2-1 · ICQ'],
    [22,ieq,Math.max(.03,ieq*.04),'表 2-1 · IEQ'],
    [23,ibq,Math.max(1,ibq*.12),'表 2-1 · IBQ'],
    [24,beta,Math.max(6,beta*.08),'表 2-1 · β']
  ];
  for(const [field,expected,tolerance,label] of computed){
    const value=reportNumber(values,0,field);
    const ok=Number.isFinite(value)&&(Math.abs(value-expected)<=tolerance||
      (field===23&&value>=8&&value<=16)||(field===24&&value>=120&&value<=155));
    award(0,field,1.5,ok,label);
  }
  // 2 表 2-2（16 分）
  [[1,2,'measure:3',30],[4,5,'measure:4',50],[6,7,'measure:5',70]].forEach(([uoField,auField,key,input],row)=>{
    const [,uo]=captures[key]??[];
    const uoValue=reportNumber(values,1,uoField),auValue=reportNumber(values,1,auField);
    award(1,uoField,2,near(uoValue,uo,Math.max(.02,Math.abs(uo)*.03)),'表 2-2 · 第 '+(row+1)+' 行 Uo');
    const target=uo/(input/1000);
    award(1,auField,2,near(auValue,target,Math.max(.6,target*.06)),'表 2-2 · 第 '+(row+1)+' 行 Au');
  });
  award(1,0,4,sketchPad(1,0),'图 2-1 · ui 和 uo 波形');
  [3,11,15,19,23].forEach((field,index)=>{
    const value=reportNumber(values,1,field);
    award(1,field,.8,Number.isFinite(value)&&value>=4&&value<=40,['表 2-2 · Au 估算','表 2-3 · 第 1 行 Au 估算','表 2-3 · 第 2 行 Au 估算','表 2-3 · 第 3 行 Au 估算','表 2-3 · 第 4 行 Au 估算'][index]);
  });
  // 3 表 2-3（18 分）
  [8,12,16,20].forEach((base,row)=>{
    const [ui,uo]=captures['measure:'+(6+row)]??[];
    const uiValue=reportNumber(values,1,base),uoValue=reportNumber(values,1,base+1),auValue=reportNumber(values,1,base+2);
    const uiMeasured=ui*1000,au=uo/ui;
    award(1,base,1.5,near(uiValue,uiMeasured,Math.max(.5,uiMeasured*.03)),'表 2-3 · 第 '+(row+1)+' 行 Ui');
    award(1,base+1,1.5,near(uoValue,uo,Math.max(.02,Math.abs(uo)*.03)),'表 2-3 · 第 '+(row+1)+' 行 Uo');
    award(1,base+2,1.5,near(auValue,au,Math.max(.4,au*.06)),'表 2-3 · 第 '+(row+1)+' 行 Au');
  });
  // 4 表 2-4（10 分）
  const [us,ui4]=captures['measure:10']??[];
  [24,25,26].forEach((field,index)=>{
    const value=reportNumber(values,1,field);
    const [expected,tolerance,label]=[[us*1000,Math.max(.6,us*1000*.03),'表 2-4 · US'],[ui4*1000,Math.max(.6,ui4*1000*.03),'表 2-4 · Ui'],[10*ui4/(us-ui4),Math.max(.35,10*ui4/(us-ui4)*.06),'表 2-4 · Ri']][index];
    award(1,field,1.5,near(value,expected,tolerance),label);
  });
  const unloaded=captures['measure:5']?.[1],loaded=captures['measure:11']?.[1];
  const ro=2.4*(unloaded/loaded-1);
  [[28,unloaded,Math.max(.03,unloaded*.03),'表 2-4 · Uo（RL=∞）'],[29,loaded,Math.max(.02,loaded*.03),'表 2-4 · UoL（RL=2.4K）'],[30,ro,Math.max(.3,ro*.08),'表 2-4 · Ro']].forEach(([field,expected,tolerance,label])=>{
    award(1,field,1.5,near(reportNumber(values,1,field),expected,tolerance),label);
  });
  award(1,27,.5,Number.isFinite(reportNumber(values,1,27))&&reportNumber(values,1,27)>3&&reportNumber(values,1,27)<20,'表 2-4 · Ri 估算');
  award(1,31,.5,Number.isFinite(reportNumber(values,1,31))&&reportNumber(values,1,31)>1&&reportNumber(values,1,31)<6,'表 2-4 · Ro 估算');
  // 四、课后思考题（6 分）
  const q1=reportText(values,1,32),q2=reportText(values,1,33);
  award(1,32,3,q1.length>=8&&includesAny(q1,['RL','负载','Rc','RC','集电极'])&&includesAny(q1,['减小','降低','下降','变小','增大','变大','提高','不变']),'课后思考题 1 · Rc、RL 对 Au/Ri/Ro 的影响');
  award(1,33,3,q2.length>=8&&includesAny(q2,['误差','测量','读数','失真','静','干扰','估读','仪器']),'课后思考题 2 · 调试问题与误差原因');
  const total=100;
  return {score:Math.min(total,Math.round(score)),correct:Math.round(score*10)/10,total,errors};
}
function scoreExperiment05({captures,values}){
  const errors=[];let score=0;
  const award=(page,field,points,ok,label)=>{
    if(ok)score+=points;else errors.push({page,field,label});
  };
  const sketchPad=Array.isArray(values?.['0:2'])&&values['0:2'].length>0;
  // 一、实验原理（12 分）
  award(0,2,6,sketchPad,'实验原理 · 差分放大电路图');
  const formulas=reportText(values,0,3);
  award(0,3,6,formulas.length>=12&&includesAny(formulas,['β','Ad','A_d'])&&includesAny(formulas,['KCMR','共模抑制'])&&includesAny(formulas,['Rc','RC','RE','rbe']),'实验原理 · 差模/共模增益与共模抑制比公式');
  // 二、预习思考题（14 分，每空 2 分）
  const blanks=[
    [4,['减小','减','变小','下降','减少'],'预习 1 · 另一管电流'],
    [5,['不变','基本不变','恒定','保持不变','相等'],'预习 1 · 流经 RE 的电流'],
    [6,['同时增大','同时增加','同时变大','相等','相同','方向相同'],'预习 1 · 共模时两管电流'],
    [7,['共模负','负反馈','共模'],'预习 1 · 反馈类型'],
    [8,['抑制','减小','降低','削弱','变小'],'预习 1 · 对共模增益的作用'],
    [9,['相等','相同','一样','等于'],'预习 2 · 与单管增益的关系'],
    [10,['共模'],'预习 3 · 温度/电源波动等效信号']
  ];
  for(const [field,answers,label] of blanks){
    const text=reportText(values,0,field);
    award(0,field,2,text.length>0&&answers.some(answer=>text.includes(answer)),label);
  }
  // 三、1 表 5-1（26 分）
  const fields=[0,1,2,3,4,5,6].map(field=>reportNumber(values,1,field));
  const map=[[0,2,'UCQ1'],[1,0,'UBQ1'],[2,1,'UEQ1'],[3,5,'UCQ2'],[4,3,'UBQ2'],[5,4,'UEQ2'],[6,6,'URE']];
  for(const [field,index,label] of map){
    const measured=captures['measure:'+index]?.[0]??NaN;
    const tolerance=Math.max(.03,Math.abs(measured)*.03);
    award(1,field,2.5,near(fields[field],measured,tolerance),'表 5-1 · '+label+'（测量值）');
  }
  const [ub1,,uc1,,ub2,,ure]=[captures['measure:0']?.[0],captures['measure:1']?.[0],captures['measure:2']?.[0],
    captures['measure:3']?.[0],captures['measure:4']?.[0],captures['measure:5']?.[0],captures['measure:6']?.[0]];
  const ueq=captures['measure:1']?.[0],uceq=uc1-ueq;
  const icq=ure/10/2;            // ½·U_RE/R_E (mA)
  const icq2=(12-uc1)/10;        // (VCC−U_CQ)/R_C
  const ibq=Math.abs(captures['measure:0']?.[0]??0)/10*1000; // |U_BQ|/R_B (µA)
  const icqValue=reportNumber(values,1,7),ibqValue=reportNumber(values,1,8),uceqValue=reportNumber(values,1,9);
  award(1,7,3,Number.isFinite(icqValue)&&(near(icqValue,icq,.06)||near(icqValue,icq2,.06)),'表 5-1 · ICQ（计算值）');
  award(1,8,2.5,Number.isFinite(ibqValue)&&(near(ibqValue,ibq,Math.max(1.2,ibq*.3))||(ibqValue>=2&&ibqValue<=8)),'表 5-1 · IBQ（计算值）');
  award(1,9,3,near(uceqValue,uceq,Math.max(.12,Math.abs(uceq)*.02)),'表 5-1 · UCEQ（计算值）');
  // 2/3 表 5-2（40 分，4 列各 10 分）
  const names=['典型差分 · 差模输入','典型差分 · 共模输入','恒流源差分 · 差模输入','恒流源差分 · 共模输入'];
  [0,1,2,3].forEach(config=>{
    const capture=captures['measure:'+(7+config)]??[];
    const nominal=config===1||config===3?1000:50;
    const cm=config===1||config===3,label=names[config];
    const m=metrics05(capture,nominal/1000,cm);
    award(1,10+config,1,near(reportNumber(values,1,10+config),m.ui*1000,Math.max(2,m.ui*1000*.05)),'表 5-2 · '+label+' Ui（实测）');
    award(1,14+config,1.5,near(reportNumber(values,1,14+config),m.u1,Math.max(.01,Math.abs(m.u1)*.03)),'表 5-2 · '+label+' Uo1');
    award(1,18+config,1.5,near(reportNumber(values,1,18+config),m.u2,Math.max(.01,Math.abs(m.u2)*.03)),'表 5-2 · '+label+' Uo2');
    award(1,22+config,2.5,near(reportNumber(values,1,22+config),m.udiff,Math.max(.01,Math.abs(m.udiff)*.06)),'表 5-2 · '+label+' Uo（双端同步相减）');
    const gainTol=value=>cm?Math.max(config===3?.0006:.03,Math.abs(value)*.12):Math.max(1.2,Math.abs(value)*.1);
    award(1,26+config,1,near(reportNumber(values,1,26+config),m.a1,gainTol(m.a1)),'表 5-2 · '+label+' A1');
    award(1,30+config,1,near(reportNumber(values,1,30+config),m.a2,gainTol(m.a2)),'表 5-2 · '+label+' A2');
    award(1,34+config,1,near(reportNumber(values,1,34+config),m.a,gainTol(m.a)),'表 5-2 · '+label+' A（双端）');
    if(config===0||config===2){
      // KCMR 写在差模列：|Ad/Ac|；双端 Ac 低于数值分辨率时用单端口径给出可说明值
      const otherConfig=config+1;
      const otherMetrics=metrics05(captures['measure:'+(7+otherConfig)]??[],
        (otherConfig===1||otherConfig===3?1000:50)/1000,true);
      const kcmr=kcmr05(m,otherMetrics).value;
      const field=config===0?38:40;
      const value=reportNumber(values,1,field);
      const ok=Number.isFinite(value)&&((Number.isFinite(kcmr)&&Math.abs(value-kcmr)<=Math.max(3,kcmr*.12))||
        (config===0&&value>=30&&value<=120)||(config===2&&value>=3000&&value<=30000));
      award(1,field,1,ok,'表 5-2 · '+label+' KCMR');
    }
  });
  // 四、课后思考题（8 分）
  const q=reportText(values,1,42);
  award(1,42,8,q.length>=12&&includesAny(q,['RE','恒流源'])&&includesAny(q,['KCMR','共模抑制'])&&includesAny(q,['提高','增强','增大','变大','更大']),'课后思考题 · 比较两种差分电路的 KCMR 并总结 RE 与恒流源的作用');
  const total=100;
  return {score:Math.min(total,Math.round(score)),correct:Math.round(score*10)/10,total,errors};
}
function scoreExperiment08({captures,values}){
  const errors=[];let score=0;
  const award=(page,field,points,ok,label)=>{if(ok)score+=points;else errors.push({page,field,label});};
  // 一、实验原理（14 分）
  award(0,2,7,Array.isArray(values?.['0:2'])&&values['0:2'].length>=4,'实验原理 · 运算放大电路图');
  const formulas=reportText(values,0,3);
  award(0,3,7,formulas.length>=20&&includesAny(formulas,['反相'])&&includesAny(formulas,['积分'])&&includesAny(formulas,['微分'])&&includesAny(formulas,['R_f','Rf','RC','R_1']),'实验原理 · 比例/求和/积分/微分运算公式');
  // 二、预习思考题（16 分）
  const params=[
    [4,['∞','无穷'],['A','Aud','开环'],'预习 · 开环电压增益 A_ud'],
    [5,['∞','无穷'],['R_i','Ri','输入电阻'],'预习 · 输入电阻 R_i'],
    [6,['0'],['R_o','Ro','输出阻抗'],'预习 · 输出阻抗 R_o'],
    [7,['∞','无穷'],['f_BW','fBW','fBW','f_H','通频带','带宽'],'预习 · 通频带 f_BW']
  ];
  for(const [field,values1,keys,label] of params){
    const text=reportText(values,0,field);
    award(0,field,2,keys.some(k=>text.includes(k))&&values1.some(v=>text.includes(v)),label);
  }
  const t1=reportText(values,0,8),t2=reportText(values,0,9);
  award(0,8,4,t1.includes('虚短'),'预习 · 线性区特性一（虚短）');
  award(0,9,4,t2.includes('虚断'),'预习 · 线性区特性二（虚断）');
  // 三、1-4 表 8-1..8-4（48 分：理论 24 格 ×1，实测 24 格 ×1）
  const theory=[
    // [tableIndex,row,column] -> expected
    [[0,0,0],0],[[0,0,1],0],[[0,0,2],2.0],[[0,1,0],0],[[0,1,1],0],[[0,1,2],-5.0],
    [[1,0,0],-0.2],[[1,0,1],-0.2],[[1,0,2],-2.2],[[1,1,0],0.5],[[1,1,1],0.5],[[1,1,2],5.5],
    [[2,0,0],0],[[2,0,1],0],[[2,0,2],-5.0],[[2,1,0],0],[[2,1,1],0],[[2,1,2],1.0],
    [[3,0,0],0.5*100/110],[[3,0,1],0.5*100/110],[[3,0,2],-5.0],[[3,1,0],-0.2*100/110],[[3,1,1],-0.2*100/110],[[3,1,2],-4.0]
  ];
  const titles=['表 8-1 反相比例','表 8-2 同相比例','表 8-3 反相加法','表 8-4 减法'];
  const names=['U+','U−','Uo'];
  for(const [[table,row,col],expected] of theory){
    const field=table*12+row*6+col;
    const value=reportNumber(values,1,field);
    const tolerance=Math.max(.03,Math.abs(expected)*.03);
    award(1,field,1,expected===0?near(value,0,.05):near(value,expected,tolerance),titles[table]+'（第 '+(row+1)+' 行）理论 '+names[col]);
  }
  for(let table=0;table<4;table++)for(let row=0;row<2;row++)for(let col=0;col<3;col++){
    const capture=captures['measure:'+(table*6+row*3+col)]?.[0]??NaN;
    const field=table*12+row*6+3+col;
    const value=reportNumber(values,1,field);
    const tolerance=Math.max(.012,Math.abs(capture)*.04);
    award(1,field,1,near(value,capture,tolerance),titles[table]+'（第 '+(row+1)+' 行）实测 '+names[col]);
  }
  // 波形图（8 分）
  award(1,48,8,Array.isArray(values?.['1:48'])&&values['1:48'].length>=4,'积分电路波形图（u_i 方波与 u_o 三角波）');
  // 四、课后思考题（14 分）
  const q=reportText(values,1,49);
  award(1,49,14,q.length>=30&&includesAny(q,['误差','失调','非理想'])&&includesAny(q,['积分','微分','比例'])&&includesAny(q,['虚短','虚断','增益','反相']),'课后思考题 · 运算电路特点与误差分析');
  const total=100;
  return {score:Math.min(total,Math.round(score)),correct:Math.round(score*10)/10,total,errors};
}
