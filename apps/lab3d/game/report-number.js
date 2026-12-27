export function roundReportNumber(value,decimals=3){
  if(typeof value!=='number'&&(typeof value!=='string'||!value.trim()))return '';
  const n=Number(value);
  if(!Number.isFinite(n))return '';
  const rounded=Number(n.toFixed(decimals));
  const [coefficient,exponent='0']=String(n).split('e');
  const places=(coefficient.split('.')[1]?.length??0)-Number(exponent);
  // Binary floating point can put a decimal midpoint just below the tie (e.g. 0.4995).
  if(places===decimals+1&&coefficient.endsWith('5')){
    return n.toLocaleString('en-US',{useGrouping:false,maximumFractionDigits:decimals});
  }
  if(String(rounded).includes('e')){
    return rounded.toLocaleString('en-US',{useGrouping:false,maximumFractionDigits:decimals});
  }
  return String(rounded);
}

const numericPattern='[+-]?(?:\\d+\\.?\\d*|\\.\\d+)(?:e[+-]?\\d+)?';
const numericText=new RegExp('^'+numericPattern+'$','i');
const measurementText=new RegExp('^('+numericPattern+')\\s*(\\S.*)?$','i');
const unitGroups=[
  {hz:1,khz:1000,mhz:1e6},
  {us:1,ms:1000,s:1e6},
  {mv:1,v:1000,vpp:1000,vrms:1000},
  {'ω':1,'kω':1000},
  {ua:1,ma:1000,a:1e6},
];
const normalizeUnit=unit=>unit.toLowerCase().replace(/[μµ]/g,'u');

export function parseReportNumber(value,targetUnit){
  if(typeof value==='string'){
    const match=value.trim().replaceAll('−','-').match(measurementText);
    if(!match)return null;
    value=Number(match[1]);
    if(match[2]){
      if(!targetUnit)return null;
      const from=normalizeUnit(match[2]);
      const to=normalizeUnit(targetUnit);
      if(from!==to){
        const group=unitGroups.find(scales=>Object.hasOwn(scales,from)&&Object.hasOwn(scales,to));
        if(!group)return null;
        value*=group[from]/group[to];
      }
    }
  }
  return Number.isFinite(value)?value:null;
}

export function formatReportValue(value){
  if(typeof value==='number'||(typeof value==='string'&&numericText.test(value.trim()))){
    return roundReportNumber(value);
  }
  return value;
}

export function formatReportMeasurement(value,unit,scale=1){
  return Number.isFinite(value)?roundReportNumber(value*scale)+' '+unit:formatReportValue(value);
}

export function formatReportResistance(ohms){
  return ohms>=1000?formatReportMeasurement(ohms,'kΩ',.001):formatReportMeasurement(ohms,'Ω');
}
