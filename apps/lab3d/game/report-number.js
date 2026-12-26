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

const numericText=/^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i;

export function formatReportValue(value){
  if(typeof value==='number'||(typeof value==='string'&&numericText.test(value.trim()))){
    return roundReportNumber(value);
  }
  return value;
}
