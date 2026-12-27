import {metrics05,kcmr05} from './analog-course-guide.js';
import {lab01Specs} from './guide-lab01.js';
import {RC_SUBSTITUTIONS,SWEEP_FREQUENCIES,sweepOutputRms} from './compare/schema.js?v=ui-27';
import {waveformTarget} from './waveform-card.js';
import {formatReportMeasurement,formatReportResistance,roundReportNumber} from './report-number.js';

export {roundReportNumber};

// Standard answers, computed report values and sketch strokes used by the
// "帮我做这一步" assistant. Everything here is deterministic data taken from the
// verified 100/100 walkthroughs; it is only written when the student explicitly
// clicks the helper button (jumping ahead never auto-fills the report).

const SKETCH02_AMP={"strokes":[[[120,28],[126,28],[131.9,28],[137.9,28],[143.8,28],[149.8,28],[155.7,28],[161.7,28],[167.7,28],[173.6,28],[179.6,28],[185.5,28],[191.5,28],[197.4,28],[203.4,28],[209.4,28],[215.3,28],[221.3,28],[227.2,28],[233.2,28],[239.1,28],[245.1,28],[251.1,28],[257,28],[263,28],[268.9,28],[274.9,28],[280.9,28],[286.8,28],[292.8,28],[298.7,28],[304.7,28],[310.6,28],[316.6,28],[322.6,28],[328.5,28],[334.5,28],[340.4,28],[346.4,28],[352.3,28],[358.3,28],[364.3,28],[370.2,28],[376.2,28],[382.1,28],[388.1,28],[394,28],[400,28]],[[246,46],[252.7,46],[259.3,46],[266,46]],[[266,46],[266,52.3],[266,58.5],[266,64.8],[266,71],[266,77.3],[266,83.5],[266,89.8],[266,96]],[[266,96],[259.3,96],[252.7,96],[246,96]],[[246,96],[246,89.8],[246,83.5],[246,77.3],[246,71],[246,64.8],[246,58.5],[246,52.3],[246,46]],[[256,28],[256,34],[256,40],[256,46]],[[256,96],[256,101.8],[256,107.5],[256,113.3],[256,119],[256,124.8],[256,130.5],[256,136.3],[256,142]],[[280,164],[279.4,169.3],[277.6,174.4],[274.8,179],[271,182.8],[266.4,185.6],[261.3,187.4],[256,188],[250.7,187.4],[245.6,185.6],[241,182.8],[237.2,179],[234.4,174.4],[232.6,169.3],[232,164],[232.6,158.7],[234.4,153.6],[237.2,149],[241,145.2],[245.6,142.4],[250.7,140.6],[256,140],[261.3,140.6],[266.4,142.4],[271,145.2],[274.8,149],[277.6,153.6],[279.4,158.7],[280,164]],[[236,150],[236,155.6],[236,161.2],[236,166.8],[236,172.4],[236,178]],[[196,164],[201.7,164],[207.4,164],[213.1,164],[218.9,164],[224.6,164],[230.3,164],[236,164]],[[236,172],[241.1,174.3],[246.3,176.6],[251.4,178.9],[256.6,181.1],[261.7,183.4],[266.9,185.7],[272,188]],[[272,188],[272,193],[272,198]],[[262,198],[268.7,198],[275.3,198],[282,198]],[[282,198],[282,204],[282,210],[282,216],[282,222],[282,228]],[[282,228],[275.3,228],[268.7,228],[262,228]],[[262,228],[262,222],[262,216],[262,210],[262,204],[262,198]],[[272,228],[272,233.3],[272,238.7],[272,244]],[[100,244],[106,244],[112.1,244],[118.1,244],[124.2,244],[130.2,244],[136.2,244],[142.3,244],[148.3,244],[154.3,244],[160.4,244],[166.4,244],[172.5,244],[178.5,244],[184.5,244],[190.6,244],[196.6,244],[202.6,244],[208.7,244],[214.7,244],[220.8,244],[226.8,244],[232.8,244],[238.9,244],[244.9,244],[250.9,244],[257,244],[263,244],[269.1,244],[275.1,244],[281.1,244],[287.2,244],[293.2,244],[299.2,244],[305.3,244],[311.3,244],[317.4,244],[323.4,244],[329.4,244],[335.5,244],[341.5,244],[347.5,244],[353.6,244],[359.6,244],[365.7,244],[371.7,244],[377.7,244],[383.8,244],[389.8,244],[395.8,244],[401.9,244],[407.9,244],[414,244],[420,244]],[[54,164],[60.3,164],[66.6,164],[72.9,164],[79.1,164],[85.4,164],[91.7,164],[98,164]],[[98,150],[98,155.6],[98,161.2],[98,166.8],[98,172.4],[98,178]],[[108,150],[108,155.6],[108,161.2],[108,166.8],[108,172.4],[108,178]],[[108,164],[113.9,164],[119.7,164],[125.6,164],[131.5,164],[137.3,164],[143.2,164],[149.1,164],[154.9,164],[160.8,164],[166.7,164],[172.5,164],[178.4,164],[184.3,164],[190.1,164],[196,164]],[[256,142],[262.2,142],[268.4,142],[274.6,142],[280.8,142],[287,142],[293.2,142],[299.4,142],[305.6,142],[311.8,142],[318,142]],[[318,128],[318,133.6],[318,139.2],[318,144.8],[318,150.4],[318,156]],[[328,128],[328,133.6],[328,139.2],[328,144.8],[328,150.4],[328,156]],[[328,142],[333.8,142],[339.7,142],[345.5,142],[351.4,142],[357.2,142],[363.1,142],[368.9,142],[374.8,142],[380.6,142],[386.5,142],[392.3,142],[398.2,142],[404,142]],[[404,142],[404,148.7],[404,155.3],[404,162]],[[392,162],[398,162],[404,162],[410,162],[416,162]],[[392,162],[398,162],[404,162],[410,162],[416,162]],[[416,162],[416,167.8],[416,173.5],[416,179.3],[416,185],[416,190.8],[416,196.5],[416,202.3],[416,208]],[[416,208],[410,208],[404,208],[398,208],[392,208]],[[392,208],[392,202.3],[392,196.5],[392,190.8],[392,185],[392,179.3],[392,173.5],[392,167.8],[392,162]],[[404,208],[404,214],[404,220],[404,226],[404,232],[404,238],[404,244]],[[404,244],[404,244]],[[396,244],[401.3,244],[406.7,244],[412,244]],[[400,248],[408,248]],[[122,244],[128.7,244],[135.3,244],[142,244]],[[128,249],[136,249]],[[266,244],[272,244],[278,244]],[[269,249],[275,249]],[[30,164],[36,164],[42,164],[48,164],[54,164]],[[44,158],[49,161],[54,164]],[[44,170],[49,167],[54,164]],[[404,142],[409.6,142],[415.2,142],[420.8,142],[426.4,142],[432,142]],[[422,136],[427,139],[432,142]],[[422,148],[427,145],[432,142]]]};
function sineStroke({xStart,xEnd,axisY},amplitude,cycles){
  return Array.from({length:97},(_,i)=>{
    const t=i/96;
    return [xStart+(xEnd-xStart)*t,axisY-amplitude*Math.sin(2*Math.PI*cycles*t)];
  });
}
const SKETCH05_DIFF={"strokes":[[[96,30],[102,30],[107.9,30],[113.9,30],[119.9,30],[125.8,30],[131.8,30],[137.7,30],[143.7,30],[149.7,30],[155.6,30],[161.6,30],[167.6,30],[173.5,30],[179.5,30],[185.5,30],[191.4,30],[197.4,30],[203.3,30],[209.3,30],[215.3,30],[221.2,30],[227.2,30],[233.2,30],[239.1,30],[245.1,30],[251.1,30],[257,30],[263,30],[268.9,30],[274.9,30],[280.9,30],[286.8,30],[292.8,30],[298.8,30],[304.7,30],[310.7,30],[316.7,30],[322.6,30],[328.6,30],[334.5,30],[340.5,30],[346.5,30],[352.4,30],[358.4,30],[364.4,30],[370.3,30],[376.3,30],[382.3,30],[388.2,30],[394.2,30],[400.1,30],[406.1,30],[412.1,30],[418,30],[424,30]],[[180,48],[185.5,48],[191,48],[196.5,48],[202,48]],[[202,48],[202,54.3],[202,60.5],[202,66.8],[202,73],[202,79.3],[202,85.5],[202,91.8],[202,98]],[[202,98],[196.5,98],[191,98],[185.5,98],[180,98]],[[180,98],[180,91.8],[180,85.5],[180,79.3],[180,73],[180,66.8],[180,60.5],[180,54.3],[180,48]],[[306,48],[311.5,48],[317,48],[322.5,48],[328,48]],[[328,48],[328,54.3],[328,60.5],[328,66.8],[328,73],[328,79.3],[328,85.5],[328,91.8],[328,98]],[[328,98],[322.5,98],[317,98],[311.5,98],[306,98]],[[306,98],[306,91.8],[306,85.5],[306,79.3],[306,73],[306,66.8],[306,60.5],[306,54.3],[306,48]],[[191,30],[191,36],[191,42],[191,48]],[[191,98],[191,104],[191,110],[191,116],[191,122],[191,128],[191,134],[191,140],[191,146]],[[317,30],[317,36],[317,42],[317,48]],[[317,98],[317,104],[317,110],[317,116],[317,122],[317,128],[317,134],[317,140],[317,146]],[[215,172],[214.4,177.3],[212.6,182.4],[209.8,187],[206,190.8],[201.4,193.6],[196.3,195.4],[191,196],[185.7,195.4],[180.6,193.6],[176,190.8],[172.2,187],[169.4,182.4],[167.6,177.3],[167,172],[167.6,166.7],[169.4,161.6],[172.2,157],[176,153.2],[180.6,150.4],[185.7,148.6],[191,148],[196.3,148.6],[201.4,150.4],[206,153.2],[209.8,157],[212.6,161.6],[214.4,166.7],[215,172]],[[341,172],[340.4,177.3],[338.6,182.4],[335.8,187],[332,190.8],[327.4,193.6],[322.3,195.4],[317,196],[311.7,195.4],[306.6,193.6],[302,190.8],[298.2,187],[295.4,182.4],[293.6,177.3],[293,172],[293.6,166.7],[295.4,161.6],[298.2,157],[302,153.2],[306.6,150.4],[311.7,148.6],[317,148],[322.3,148.6],[327.4,150.4],[332,153.2],[335.8,157],[338.6,161.6],[340.4,166.7],[341,172]],[[173,157],[173,163],[173,169],[173,175],[173,181],[173,187]],[[118,172],[124.1,172],[130.2,172],[136.3,172],[142.4,172],[148.6,172],[154.7,172],[160.8,172],[166.9,172],[173,172]],[[335,157],[335,163],[335,169],[335,175],[335,181],[335,187]],[[390,172],[383.9,172],[377.8,172],[371.7,172],[365.6,172],[359.4,172],[353.3,172],[347.2,172],[341.1,172],[335,172]],[[173,181],[178.3,183.3],[183.7,185.7],[189,188],[194.3,190.3],[199.7,192.7],[205,195]],[[205,195],[205,201.3],[205,207.5],[205,213.8],[205,220]],[[335,181],[329.7,183.3],[324.3,185.7],[319,188],[313.7,190.3],[308.3,192.7],[303,195]],[[303,195],[303,201.3],[303,207.5],[303,213.8],[303,220]],[[205,220],[211.1,220],[217.3,220],[223.4,220],[229.5,220],[235.6,220],[241.8,220],[247.9,220],[254,220],[260.1,220],[266.3,220],[272.4,220],[278.5,220],[284.6,220],[290.8,220],[296.9,220],[303,220]],[[254,220],[254,227],[254,234]],[[271,251],[270.6,254.8],[269.3,258.4],[267.3,261.6],[264.6,264.3],[261.4,266.3],[257.8,267.6],[254,268],[250.2,267.6],[246.6,266.3],[243.4,264.3],[240.7,261.6],[238.7,258.4],[237.4,254.8],[237,251],[237.4,247.2],[238.7,243.6],[240.7,240.4],[243.4,237.7],[246.6,235.7],[250.2,234.4],[254,234],[257.8,234.4],[261.4,235.7],[264.6,237.7],[267.3,240.4],[269.3,243.6],[270.6,247.2],[271,251]],[[254,268],[254,274.7],[254,281.3],[254,288]],[[218,288],[224,288],[230,288],[236,288],[242,288],[248,288],[254,288],[260,288],[266,288],[272,288],[278,288],[284,288],[290,288]],[[236,294],[242,294],[248,294],[254,294],[260,294],[266,294],[272,294]],[[246,300],[251.3,300],[256.7,300],[262,300]],[[191,128],[184.9,128],[178.8,128],[172.7,128],[166.6,128],[160.5,128],[154.5,128],[148.4,128],[142.3,128],[136.2,128],[130.1,128],[124,128]],[[92,112],[100,112]],[[92,144],[100,144]],[[317,128],[323.1,128],[329.3,128],[335.4,128],[341.5,128],[347.6,128],[353.8,128],[359.9,128],[366,128]],[[382,112],[390,112]],[[382,144],[390,144]],[[80,172],[86.3,172],[92.7,172],[99,172],[105.3,172],[111.7,172],[118,172]],[[80,172],[79.9,172.9],[79.6,173.7],[79.1,174.5],[78.5,175.1],[77.7,175.6],[76.9,175.9],[76,176],[75.1,175.9],[74.3,175.6],[73.5,175.1],[72.9,174.5],[72.4,173.7],[72.1,172.9],[72,172],[72.1,171.1],[72.4,170.3],[72.9,169.5],[73.5,168.9],[74.3,168.4],[75.1,168.1],[76,168],[76.9,168.1],[77.7,168.4],[78.5,168.9],[79.1,169.5],[79.6,170.3],[79.9,171.1],[80,172]],[[390,172],[396.3,172],[402.7,172],[409,172],[415.3,172],[421.7,172],[428,172]],[[436,172],[435.9,172.9],[435.6,173.7],[435.1,174.5],[434.5,175.1],[433.7,175.6],[432.9,175.9],[432,176],[431.1,175.9],[430.3,175.6],[429.5,175.1],[428.9,174.5],[428.4,173.7],[428.1,172.9],[428,172],[428.1,171.1],[428.4,170.3],[428.9,169.5],[429.5,168.9],[430.3,168.4],[431.1,168.1],[432,168],[432.9,168.1],[433.7,168.4],[434.5,168.9],[435.1,169.5],[435.6,170.3],[435.9,171.1],[436,172]],[[36,128],[42.4,128],[48.8,128],[55.2,128],[61.6,128],[68,128]],[[392,128],[398.4,128],[404.8,128],[411.2,128],[417.6,128],[424,128]]]};
const strokesOf=data=>Array.isArray(data?.strokes)?data.strokes:Array.isArray(data)?data:[];

// ---------- 实验 02 ----------
const LAB02={
  '0:3':"Au = -β(Rc∥RL)/rbe，Ri = Rb∥rbe，Ro ≈ Rc，其中 rbe = rbb' + (1+β)26mV/IEQ。",
  '0:4':'正偏','0:5':'反偏','0:6':'正偏','0:7':'正偏','0:8':'<','0:9':'0','0:10':'0',
  '0:11':'VCC','0:12':'反偏','0:13':'反偏','0:14':'饱和','0:15':'截止',
  '1:3':'-20','1:11':'-10.2','1:15':'-13.8','1:19':'-8.2','1:23':'-6.8','1:27':'7.5','1:31':'2.4',
  '1:32':'Rc 或 RL 减小时，集电极等效负载电阻减小，电压放大倍数 |Au| 减小；输入电阻 Ri 由偏置电阻与 rbe 并联决定，基本不变；输出电阻 Ro 约为 Rc，基本不变。',
  '1:33':'调试时静态工作点偏移会使输出出现饱和或截止失真；读数误差主要来自万用表量程选择、示波器波形估读、信号源幅值偏差以及导线接触电阻和干扰。'
};
function answer02(captures){
  const map={...LAB02};
  map['0:2']=strokesOf(SKETCH02_AMP);
  const [top,bottom]=waveformTarget('02').slots;
  map['1:0']=[sineStroke(top,top.amp*.35,1),sineStroke(bottom,-bottom.amp*.75,1)];
  const m=i=>captures['measure:'+i]??[];
  const mm=i=>{const row=m(i);return row.some(v=>v===undefined||v===null||!Number.isFinite(v))?null:row;};
  const q=[mm(0),mm(1),mm(2)];
  if(q.every(Boolean)){
    const [ub,uc,ue]=[q[0][0],q[1][0],q[2][0]];
    const icq=(12-uc)/2.4,ieq=ue/1.1,ibq=(ieq-icq)*1000,beta=ibq>0?icq/(ibq/1000):0;
    map['0:16']=roundReportNumber(ub);map['0:17']=roundReportNumber(uc);map['0:18']=roundReportNumber(ue);
    map['0:19']=roundReportNumber(ub-ue);map['0:20']=roundReportNumber(uc-ue);map['0:21']=roundReportNumber(icq);
    map['0:22']=roundReportNumber(ieq);map['0:23']=roundReportNumber(ibq);map['0:24']=roundReportNumber(beta);
  }
  // 表 2-2：第 1 行（30 mV）的 Uo/Au 在 1:1、1:2，第 2/3 行在 4:5、6:7；1:3 是 Au 估算格。
  [[3,1,2],[4,4,5],[5,6,7]].forEach(([idx,uoField,auField])=>{
    const r=mm(idx);
    if(r){map['1:'+uoField]=roundReportNumber(r[1]);map['1:'+auField]=roundReportNumber(-Math.abs(r[1]/r[0]));}
  });
  [6,7,8,9].forEach((idx,row)=>{
    const r=mm(idx);
    if(r){const base=8+row*4;map['1:'+base]=roundReportNumber(r[0]*1000);map['1:'+(base+1)]=roundReportNumber(r[1]);map['1:'+(base+2)]=roundReportNumber(-Math.abs(r[1]/r[0]));}
  });
  const r10=mm(10);
  if(r10){const [us,ui]=r10;map['1:24']=roundReportNumber(us*1000);map['1:25']=roundReportNumber(ui*1000);map['1:26']=roundReportNumber(10*ui/(us-ui));}
  const unloaded=mm(5)?.[1],loaded=mm(11)?.[1];
  if(Number.isFinite(unloaded)&&Number.isFinite(loaded)&&loaded>0){
    map['1:28']=roundReportNumber(unloaded);map['1:29']=roundReportNumber(loaded);map['1:30']=roundReportNumber(2.4*(unloaded/loaded-1));
  }
  return map;
}

// ---------- 实验 05 ----------
const LAB05={
  '0:3':'差模电压增益 Ad = −β(Rc∥RL/2)/rbe，单端输出时 Ad1 = −β(Rc∥RL/2)/(2rbe)；共模电压增益 Ac ≈ −βRc/(rbe + 2(1+β)RE)，共模抑制比 KCMR = |Ad / Ac|，其中 rbe = rbb′ + (1+β)26mV/IEQ。',
  '0:4':'减小','0:5':'不变','0:6':'同时增大','0:7':'负','0:8':'降低','0:9':'相等','0:10':'共模',
  '1:42':'恒流源的交流等效电阻比尾电阻 RE 大得多，能显著增强共模负反馈，使共模增益更小、KCMR 更高（共模抑制能力提高）；因此恒流源差分电路的共模抑制比明显增大，抑制共模干扰和温漂的能力更强。'
};
function answer05(captures){
  const map={...LAB05};
  map['0:2']=strokesOf(SKETCH05_DIFF);
  const cap=i=>{const row=captures['measure:'+i];return Array.isArray(row)&&row.length&&row.every(v=>typeof v==='number'&&Number.isFinite(v))?row:null;};
  // 表 5-1：测量点 → 报告格
  const fieldOf={0:1,1:2,2:0,3:4,4:5,5:3,6:6};
  for(let idx=0;idx<7;idx++){const c=cap(idx);if(c)map['1:'+fieldOf[idx]]=roundReportNumber(c[0]);}
  const c0=cap(0),c1=cap(1),c2=cap(2),c6=cap(6);
  if(c0&&c1&&c2&&c6){
    const ure=c6[0],uc1=c2[0],ueq=c1[0],ub1=c0[0];
    const icq=ure/10/2,icq2=(12-uc1)/10;
    map['1:7']=roundReportNumber((icq+icq2)/2);
    map['1:8']=roundReportNumber(Math.abs(ub1)/10*1000);
    map['1:9']=roundReportNumber(uc1-ueq);
  }
  const energy=[.05,1,.05,1];
  const metrics=[];
  for(let config=0;config<4;config++){
    const c=cap(7+config);
    if(!c)continue;
    const m=metrics05(c,energy[config],config===1||config===3);
    metrics[config]=m;
    map['1:'+(10+config)]=roundReportNumber(m.ui*1000);
    map['1:'+(14+config)]=roundReportNumber(m.u1);
    map['1:'+(18+config)]=roundReportNumber(m.u2);
    map['1:'+(22+config)]=roundReportNumber(m.udiff);
    map['1:'+(26+config)]=roundReportNumber(m.a1);
    map['1:'+(30+config)]=roundReportNumber(m.a2);
    map['1:'+(34+config)]=roundReportNumber(m.a);
  }
  if(metrics[0]&&metrics[1]){
    const value=kcmr05(metrics[0],metrics[1]).value;
    if(Number.isFinite(value))map['1:38']=roundReportNumber(value);
  }
  if(metrics[2]&&metrics[3]){
    const value=kcmr05(metrics[2],metrics[3]).value;
    if(Number.isFinite(value))map['1:40']=roundReportNumber(value);
  }
  return map;
}

// ---------- 实验 08 ----------
const LAB08_TEXT={
  '0:3':'反相比例：Uo = −(R_f/R_1) Ui；同相比例：Uo = (1 + R_f/R_1) Ui；反相加法：Uo = −(R_f/R_1)(Ui1 + Ui2)；减法：Uo = (R_f/R_1)(Ui2 − Ui1)；积分：Uo = −(1/RC)∫Ui dt；微分：Uo = −RC dUi/dt。',
  '0:4':'开环增益 → ∞','0:5':'输入电阻 → ∞','0:6':'输出电阻 → 0','0:7':'通频带 → ∞',
  '0:8':'虚短','0:9':'虚断',
  '1:49':'运算放大电路在比例、加法、积分和微分运算中依靠深度负反馈和虚短、虚断近似工作；实际运放存在失调电压、输入偏置电流、有限开环增益和带宽等非理想因素，会带来输出误差，积分电路还会因失调和偏置电流不断积分而产生漂移，因此需选择低失调运放并加调零电路减小误差。'
};
const LAB08_THEORY={
  '1:0':'0','1:1':'0','1:2':'2','1:6':'0','1:7':'0','1:8':'-5',
  '1:12':'-0.2','1:13':'-0.2','1:14':'-2.2','1:18':'0.5','1:19':'0.5','1:20':'5.5',
  '1:24':'0','1:25':'0','1:26':'-5','1:30':'0','1:31':'0','1:32':'1',
  '1:36':'0.455','1:37':'0.455','1:38':'-5','1:42':'-0.182','1:43':'-0.182','1:44':'-4'
};
const linePts=(a,b,step)=>{const n=Math.max(1,Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])/step));return Array.from({length:n+1},(_,i)=>[+(a[0]+(b[0]-a[0])*i/n).toFixed(1),+(a[1]+(b[1]-a[1])*i/n).toFixed(1)]);};
const rectPts=(x1,y1,x2,y2)=>[linePts([x1,y1],[x2,y1],7),linePts([x2,y1],[x2,y2],7),linePts([x2,y2],[x1,y2],7),linePts([x1,y2],[x1,y1],7)];
function ampSketch08(){
  const s=[];
  s.push(linePts([235,115],[370,170],7),linePts([370,170],[235,225],7),linePts([235,225],[235,115],7));
  s.push(linePts([55,145],[120,145],7),...rectPts(120,135,170,155),linePts([170,145],[235,145],7));
  s.push(linePts([205,145],[205,65],7),linePts([205,65],[285,65],7),...rectPts(285,55,340,75),linePts([340,65],[400,65],7),linePts([400,65],[400,170],7),linePts([400,170],[410,170],7));
  s.push(linePts([55,185],[135,185],7),...rectPts(135,175,185,195),linePts([185,185],[205,185],7));
  s.push(linePts([205,205],[235,205],7),linePts([205,205],[205,255],7),linePts([182,255],[228,255],7),linePts([190,263],[220,263],7),linePts([198,271],[212,271],7));
  s.push(linePts([370,170],[465,170],7),linePts([456,164],[468,170],7),linePts([456,176],[468,170],7));
  s.push(linePts([250,136],[262,136],7),linePts([256,130],[256,142],7),linePts([250,196],[262,196],7));
  s.push(linePts([55,315],[120,315],7),...rectPts(120,305,170,325),linePts([170,315],[235,315],7));
  s.push(linePts([235,290],[350,340],7),linePts([350,340],[235,365],7));
  s.push(linePts([205,315],[205,270],7),linePts([205,270],[285,270],7),linePts([285,270],[285,290],7),linePts([285,290],[315,290],7),linePts([315,270],[315,310],7),linePts([315,290],[345,290],7),linePts([345,290],[400,290],7),linePts([400,290],[400,340],7),linePts([400,340],[410,340],7));
  s.push(linePts([205,345],[235,345],7),linePts([205,345],[205,380],7),linePts([188,380],[222,380],7),linePts([196,386],[214,386],7));
  s.push(linePts([350,340],[465,340],7));
  return s;
}
function waveSketch08(){
  const [top,bottom]=waveformTarget('08').slots;
  const xAt=(slot,i)=>slot.xStart+(slot.xEnd-slot.xStart)*(i/6);
  const inputAmplitude=top.amp*.6;
  const outputAmplitude=bottom.amp*.75;
  const square=[];
  const triangle=[[bottom.xStart,bottom.axisY-outputAmplitude]];
  for(let i=0;i<6;i++){
    const level=i%2===0?1:-1;
    const y=top.axisY-level*inputAmplitude;
    square.push([xAt(top,i),y],[xAt(top,i+1),y]);
    triangle.push([xAt(bottom,i+1),bottom.axisY+level*outputAmplitude]);
  }
  // Keep each period as a pair of distinct strokes in the report sketch.
  const strokes=[];
  for(let i=0;i<6;i+=2){
    strokes.push(square.slice(i*2,i*2+5),triangle.slice(i,i+3));
  }
  return strokes;
}
function answer08(captures){
  const map={...LAB08_TEXT,...LAB08_THEORY};
  map['0:2']=ampSketch08();
  map['1:48']=waveSketch08();
  // 实测格：表 8-1..8-4，每张表 2 行 × (U+, U−, Uo) 三列
  const tableBase=[0,12,24,36];
  for(let table=0;table<4;table++){
    for(let row=0;row<2;row++){
      for(let col=0;col<3;col++){
        const idx=table*6+row*3+col;
        const c=captures['measure:'+idx];
        const v=Array.isArray(c)?c[0]:undefined;
        if(typeof v==='number'&&Number.isFinite(v))map['1:'+(tableBase[table]+row*6+3+col)]=roundReportNumber(v);
      }
    }
  }
  return map;
}

// ---------- 实验 09 ----------
function oscSketch09(){
  const s=[];
  s.push(linePts([300,110],[380,140],6),linePts([380,140],[300,170],6),linePts([300,170],[300,110],6));
  s.push(linePts([380,140],[464,140],6),linePts([456,135],[468,140],6),linePts([456,145],[468,140],6));
  s.push(linePts([432,140],[432,68],6),linePts([432,68],[254,68],6));
  s.push(...rectPts(216,58,254,78),linePts([216,68],[184,68],6));
  s.push(linePts([176,56],[176,80],6),linePts([166,56],[166,80],6));
  s.push(linePts([166,68],[140,68],6),linePts([140,68],[140,152],6),linePts([140,152],[300,152],6));
  s.push(linePts([168,152],[168,194],6),...rectPts(158,194,178,224),linePts([168,224],[168,244],6));
  s.push(linePts([146,244],[190,244],6),linePts([154,251],[182,251],6),linePts([162,258],[174,258],6));
  s.push(linePts([300,128],[256,128],6),linePts([256,128],[256,232],6),linePts([256,232],[366,232],6));
  s.push(...rectPts(366,222,406,242),linePts([406,232],[444,232],6),linePts([444,232],[444,140],6));
  s.push(linePts([256,232],[256,250],6),linePts([238,250],[274,250],6),linePts([246,257],[266,257],6));
  s.push(linePts([312,148],[324,148],6),linePts([318,142],[318,154],6));
  s.push(linePts([312,124],[324,124],6));
  return s;
}
function waveSketch09(){
  const [slot]=waveformTarget('09').slots;
  return [sineStroke(slot,slot.amp*.75,2)];
}
const ESSAY09='C₆ 是发射极旁路电容，对交流信号可视为短路，减小了交流通路中的负反馈，使电压增益提高；移除 C₆ 后交流负反馈增强、增益下降，输出幅值明显减小甚至停振。';
const LAB09_PRE={'0:4':'电压串联负','0:5':'f = 1/(2πRC) ≈ 994.7 Hz。'};

function answer09(captures){
  const map={};
  map['0:2']=oscSketch09();
  map['0:3']='RC 串并联选频网络振荡频率 f = 1/(2πRC)，起振条件 AF > 1，反馈系数 F = 1/3。';
  Object.assign(map,LAB09_PRE);
  map['1:23']=ESSAY09;
  const sweep=f=>captures['sweep:'+f];
  const base=sweep(800)?.[1];
  if(Number.isFinite(base))map['0:6']=roundReportNumber(base);
  let best=-Infinity,bestF=null;
  SWEEP_FREQUENCIES.forEach((f,index)=>{
    const v=sweepOutputRms(sweep(f));
    if(Number.isFinite(v)){map['0:'+(7+index)]=roundReportNumber(v);if(v>best){best=v;bestF=f;}}
  });
  if(bestF!==null)map['0:15']=String(bestF);
  ['B1','C1','E1','B2','C2','E2'].forEach((name,index)=>{
    const v=captures['static:'+name]?.[0];
    if(Number.isFinite(v))map['1:'+index]=roundReportNumber(v);
  });
  const osc=captures.oscillator??[];
  if(Number.isFinite(osc[1]))map['1:6']=roundReportNumber(osc[1]);
  if(Number.isFinite(osc[0]))map['1:7']=roundReportNumber(osc[0]);
  map['1:8']=waveSketch09();
  RC_SUBSTITUTIONS.forEach(({id,field})=>{
    const c=captures['sub:'+id]??[];
    if(Number.isFinite(c[1]))map['1:'+field]=roundReportNumber(c[1]);
    if(Number.isFinite(c[0]))map['1:'+(field+1)]=roundReportNumber(c[0]);
  });
  const fb=captures.feedbackInput??[],uf=captures.feedbackUf?.[0],res=captures.feedbackResistance?.[0];
  if(Number.isFinite(fb[0]))map['1:17']=roundReportNumber(fb[0]);
  if(Number.isFinite(fb[1]))map['1:18']=roundReportNumber(fb[1]);
  if(Number.isFinite(uf))map['1:19']=roundReportNumber(uf);
  if(Number.isFinite(res)&&res>0){
    map['1:20']=formatReportResistance(res);
    map['1:22']=roundReportNumber(1200/(1200+res));
  }
  if(fb[0]>0)map['1:21']=roundReportNumber(fb[1]/fb[0]);
  return map;
}

// ---------- 实验 01 ----------
function transistorJudgement(captures){
  const pairs=[['1','2'],['1','3'],['2','3']];
  const value=(red,black)=>{
    for(let r=1;r<=3;r++){
      const p=pairs[r-1];
      if(p[0]===red&&p[1]===black)return captures['device:'+r+':1']?.[0];
      if(p[0]===black&&p[1]===red)return captures['device:'+r+':2']?.[0];
    }
    return undefined;
  };
  const fwd=v=>typeof v==='number'&&Number.isFinite(v)&&v>.2&&v<1.2;
  let base=null,type='NPN';
  for(const b of ['1','2','3']){
    const others=['1','2','3'].filter(x=>x!==b);
    if(fwd(value(b,others[0]))&&fwd(value(b,others[1]))){base=b;type='NPN';break;}
    if(fwd(value(others[0],b))&&fwd(value(others[1],b))){base=b;type='PNP';break;}
  }
  if(!base)return ['2','1','3','NPN','硅'];
  const others=['1','2','3'].filter(x=>x!==base);
  const drop=x=>type==='NPN'?value(base,x):value(x,base);
  const d=[Number(drop(others[0])),Number(drop(others[1]))];
  const ok=d.map(Number.isFinite);
  const emitter=ok[0]&&ok[1]?(d[0]>=d[1]?others[0]:others[1]):others[0];
  const collector=others.find(x=>x!==emitter);
  const material=Math.max(ok[0]?d[0]:0,ok[1]?d[1]:0)>.42?'硅':'锗';
  return [base,collector,emitter,type,material];
}
const LAB01_PRE={
  '0:4':'公共端','0:5':'公共端','0:6':'2√2',
  '0:7':'交流毫伏表或万用表误接大电压可能使输入过载，烧毁保险丝或表头。电阻档不得带电测量，应先断电再测。'
};

const LAB01_POST={
  '1:36':'指针式万用表置 R×100 或 R×1k 档正反测二极管：阻值较小（几百欧）时黑表笔接正极（阳极）、红表笔接负极（阴极），反接阻值很大；数字万用表置二极管档，显示约 0.5～0.7 V 正向压降时红表笔接正极、黑表笔接负极，反接显示 OL。',
  '1:37':'我国规定工频安全电压额定值分为 42 V、36 V、24 V、12 V、6 V 五个等级，一般环境下不高于 36 V。科普馆高压演示中，人体与大地良好绝缘且电源有高内阻限流（或为高频趋肤电流），流经人体的电流极小（微安级），未形成危险电流回路，因此安然无恙。'
};

const preLabSources={'01':[LAB01_PRE,7],'02':[LAB02,15],'05':[LAB05,10],'08':[LAB08_TEXT,9],'09':[LAB09_PRE,5]};

export function getPreLabAnswers(courseId){
  const [source,last]=preLabSources[courseId]??[{},3];
  return Object.fromEntries(Array.from({length:last-3},(_,index)=>{
    const key='0:'+(index+4);
    return [key,source[key]];
  }));
}

export function isPrincipleHelperValue(courseId,field,value){
  if(!value||Array.isArray(value)&&!value.length)return false;
  if(field===2&&Array.isArray(value)){
    const expected={
      '02':strokesOf(SKETCH02_AMP),'05':strokesOf(SKETCH05_DIFF),
      '08':ampSketch08(),'09':oscSketch09(),
    }[courseId];
    return expected&&JSON.stringify(value)===JSON.stringify(expected);
  }
  const expected={
    '02':LAB02['0:3'],
    '05':LAB05['0:3'],
    '08':LAB08_TEXT['0:3'],
    '09':'RC 串并联选频网络振荡频率 f = 1/(2πRC)，起振条件 AF > 1，反馈系数 F = 1/3。',
  }[courseId];
  return field===3&&typeof value==='string'&&value===expected;
}

const preLabQuestions={
  '01':[['共地接线',4,5],['正弦波峰峰值与有效值之比',6,6],['仪表误用与保护',7,7]],
  '02':[['三极管工作状态',4,13],['静态工作点过高或过低时的失真',14,15]],
  '05':[['增大尾电阻 RE 的影响',4,8],['差分电路的对称条件',9,9],['差分电路抑制的信号',10,10]],
  '08':[['理想运放的四项参数',4,7],['线性工作区的两个特点',8,9]],
  '09':[['反馈组态',4,4],['振荡频率',5,5]],
};

export function getPreLabQuestions(courseId){
  const answers=getPreLabAnswers(courseId);
  const mathAnswers={
    '01':{4:'测量仪器的公共端（接地夹或黑表笔）',5:'被测电路的公共端（共地 / ⊥）',6:'$2√2 ≈ 2.828$'},
    '02':{11:'$V_CC$（12 V）'},
    '05':{5:'基本不变',7:'共模负反馈',8:'抑制共模增益',10:'共模信号'},
    '08':{4:'开环电压增益 $A_ud → ∞$（无穷大）',5:'输入电阻 $R_i → ∞$（无穷大）',
      6:'输出电阻 $R_o → 0$',7:'通频带 $f_BW → ∞$（无穷大）'},
    '09':{4:'电压串联负反馈',5:'$f_0 = {1|2πRC} ≈ 994.7$ Hz。'},
  }[courseId];
  return (preLabQuestions[courseId]??[]).map(([title,first,last])=>({
    title:courseId==='05'&&first===4?'增大尾电阻 $R_E$ 的影响':title,
    answers:Array.from({length:last-first+1},(_,index)=>mathAnswers?.[first+index]??answers[`0:${first+index}`]),
  }));
}

const escapeMathText=text=>text.replace(/[&<>]/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[char]));

function renderExpression(expression){
  const tokens=/\{([^{}|]+)\|([^{}|]+)\}|([A-Za-zβπμ])(?:_([A-Za-z0-9+−]+))?(?:\^([A-Za-z0-9+−]+))?|./gu;
  return expression.replace(tokens,(token,num,den,variable,sub,sup)=>{
    if(num!==undefined)return `<span class="math-frac"><span class="math-num">${renderExpression(num)}</span><span class="math-den">${renderExpression(den)}</span></span>`;
    if(variable)return `<i>${variable}</i>${sub?`<sub>${sub}</sub>`:''}${sup?`<sup>${sup}</sup>`:''}`;
    return escapeMathText(token==='-'?'−':token);
  });
}

export function renderMath(text){
  return text.split('$').map((part,index)=>index%2
    ?`<span class="math">${renderExpression(part)}</span>`:escapeMathText(part)).join('');
}

const principleReferences={
  '01':{figures:['图1-1'],formulas:[
    '共地：信号源、示波器和交流毫伏表的公共端均接实验电路 GND。',
    '正弦信号：$V_pp = 2√2 V_rms$。测电阻或 PN 结前，先断开被测电路的电源。',
  ]},
  '02':{figures:['图2-1'],formulas:[
    '静态工作点：$I_CQ ≈ {V_CC − U_CQ|R_C}$，$U_CEQ = U_CQ − U_EQ$。',
    '小信号放大：$A_u ≈ −{β(R_C ∥ R_L)|r_be}$，$R_i ≈ R_B1 ∥ R_B2 ∥ r_be$，$R_o ≈ R_C$。',
    '输出相对输入反相。工作点过高易产生饱和削波，过低易产生截止削波。',
  ]},
  '05':{figures:['图5-1'],formulas:[
    '双端差模增益 $A_d ≈ −{β(R_C ∥ 0.5R_L)|r_be}$，单端输出时约为其一半。',
    '单端共模增益 $A_c ≈ −{βR_C|r_be + 2(1 + β)R_E}$；$K_CMR = |{A_d|A_c}|$。',
  ]},
  '08':{figures:['图8-2','图8-6'],formulas:[
    '深度负反馈且在线性区：$U_+ ≈ U_−$（虚短），$I_+ ≈ I_− ≈ 0$（虚断）。',
    '反相：$U_o = −{R_f|R_1} U_i$；同相：$U_o = (1 + {R_f|R_1}) U_i$。',
    '等阻反相加法：$U_o = −{R_f|R_1}(U_i1 + U_i2)$；匹配电阻比时，减法：$U_o = {R_f|R_1}(U_i2 − U_i1)$。',
    '零初值积分：$U_o = −{1|RC}∫U_i dt$；微分：$U_o = −RC {dU_i|dt}$。',
  ]},
  '09':{figures:['图9-2'],formulas:[
    '等值 RC 串并联选频网络：$f_0 = {1|2πRC}$，在 $f_0$ 处相移为 0、反馈系数 $F = {1|3}$。',
    '起振时 $|AF| > 1$，即 $|A| > 3$；稳幅后 $|AF| = 1$。',
  ]},
};

export const getPrincipleReference=courseId=>principleReferences[courseId];

export async function loadPrincipleFigures(handoutUrl,figures){
  const response=await fetch(handoutUrl);
  if(!response.ok)throw new Error('Handout unavailable');
  const handout=new DOMParser().parseFromString(await response.text(),'text/html');
  const drawings=[...handout.querySelectorAll('figure.handout-diagram svg')];
  return figures.map(prefix=>{
    const source=drawings.find(svg=>svg.getAttribute('aria-label')?.startsWith(prefix+'　'));
    if(!source)throw new Error('Missing handout figure '+prefix);
    return source.closest('figure');
  });
}

function lab01Answer(step,captures){
  const a=step?.anchor??{};
  if(a.page===0&&a.field!==undefined)return LAB01_PRE['0:'+a.field];
  if(a.page===0&&a.row!==undefined&&a.column!==undefined){
    const arr=captures['signal:'+a.row];
    const v=arr?.[a.column-1];
    switch(a.column){
      case 1:return v>=1000?formatReportMeasurement(v,'kHz',.001):formatReportMeasurement(v,'Hz');
      case 2:return v>=1000?formatReportMeasurement(v,'ms',.001):formatReportMeasurement(v,'μs');
      case 5:return v<1?formatReportMeasurement(v,'mV',1000):formatReportMeasurement(v,'V');
      default:return formatReportMeasurement(v,'V');
    }
  }
  if(a.page===1&&a.row===0){
    if(a.column===1||a.column===2){
      const v=captures['device:0:'+a.column]?.[0];
      return formatReportMeasurement(v,'V');
    }
    if(a.column===3)return 'A正极，B负极';
  }
  if(a.page===1&&a.row===1&&a.column>=1&&a.column<=5){
    return transistorJudgement(captures)[a.column-1];
  }
  return undefined;
}

// 姓名 / 学号由学生本人填写：助手只提示、不代写。
export function manualReportField(courseId,page,field){
  return courseId==='09'&&page===0&&(field===0||field===1);
}
function reportEntries(map){
  return Object.entries(map).map(([key,value])=>{
    const [page,field]=key.split(':').map(Number);
    return {page,field,value};
  });
}

export function reportAnswerFor({courseId,step,captures={}}){
  const anchor=step?.anchor??{};
  if(courseId==='00'){
    const entries=(captures['intro:scope']??[]).slice(0,2)
      .map((value,field)=>({page:0,field,value:roundReportNumber(value,field===0?1:3)}))
      .filter(({value})=>value!=='');
    if(anchor.field!==undefined){
      return {value:entries.find(({page,field})=>page===anchor.page&&field===anchor.field)?.value};
    }
    return {entries};
  }
  if(courseId==='01'){
    const value=lab01Answer(step,captures);
    const spec=anchor.page===0?lab01Specs[anchor.row]:undefined;
    if(spec&&value!=null&&value!==''){
      // 表 1-1 每行有七格，首格记录信号源的设定幅值。
      return {value,entries:[{page:1,field:anchor.row*7,value:spec.amplitudeLabel}]};
    }
    if(anchor.page===1&&anchor.row===1&&anchor.column===5&&value!=null&&value!==''){
      return {value,entries:reportEntries({...LAB01_PRE,...LAB01_POST})};
    }
    return {value};
  }
  if(courseId==='02'||courseId==='05'||courseId==='08'){
    const map=courseId==='02'?answer02(captures):courseId==='05'?answer05(captures):answer08(captures);
    if(anchor.field!==undefined){
      return {value:map[anchor.page+':'+anchor.field]};
    }
    return {entries:reportEntries(map)};
  }
  if(courseId==='09'){
    const map=answer09(captures);
    if(anchor.page===undefined&&anchor.field===undefined)return {entries:reportEntries(map)};
    if(anchor.page===1&&anchor.field===23)return {value:map['1:23'],entries:reportEntries(LAB09_PRE)};
    return {value:map[anchor.page+':'+anchor.field]};
  }
  return {};
}
