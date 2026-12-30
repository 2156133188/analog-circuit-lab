export function followStage(course,step){
  step=step?.courseStep??step;
  const id=step?.id??'';
  if(course==='00')return /^(dc|dmm)/.test(id)?'intro-dc':'intro-signal';
  if(course==='01')return step?.sample?'sample:'+step.sample.join(':'):'signal';
  if(course==='08'&&(step?.anchor?.type==='chip'||/^(chip|power)/.test(id)))return 'pins';
  if(['02','05','08'].includes(course))return id.match(/^measure:[0-9]+/)?.[0]??step?.diagramStage??'measure:0';
  if(course!=='09')return null;
  if(id.startsWith('report:')&&step?.diagramStage)return step.diagramStage;
  const sub=id.match(/^sub(?:-[^:]+)?:(rrc|rr|cc|restore)(?=:|$)/);
  if(sub)return sub[1];
  if(id.startsWith('static')){
    const vbe=id.match(/vbe(?:-red|-black)?:(1|2)/);
    if(vbe)return 'static:BE'+vbe[1];
    return 'static:'+(id.match(/:(B[12]|C[12]|E[12])$/)?.[1]??'B1');
  }
  if(/^(feedback-(ohm|shutdown|resistance))/.test(id))return 'feedback-ohm';
  if(/^feedback-(ch2-uf|uf)/.test(id))return 'feedback-uf';
  if(id.startsWith('feedback'))return 'feedback-output';
  if(id.startsWith('reference'))return 'restore';
  if(id.startsWith('osc'))return 'osc';
  return 'sweep';
}
