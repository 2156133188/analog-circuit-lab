import {nextMeasureAction} from './scope-panel.js';

// Keep the repair instructions tied to the same physical controls a student
// can operate. No repair action writes directly to a measurement slot.
export function createPanelTraining(state,scope,generator){
  function measureIssue(required){
    const action=nextMeasureAction(state,required);
    if(!action)return null;
    const {menu,slots,slot}=state.scopePanel;
    const selectedType=slots[slot].type;
    const missing=required.find(name=>!slots.some(s=>s.type===name&&s.source1===1));
    const key=action.key;
    const name=missing??'测量结果';
    const detail=required.includes('Vrms')?
      'Vavg 是平均值。无直流偏置的正弦波，整周期平均值接近 0 V。有效值请读 Vrms。表 1-1 还需要频率、周期和峰峰值。':
      '测量位置可以编辑。选中位置以后更换测量类型或信号来源，返回时留意通道颜色。';
    let text;
    if(key==='scopeMeasure')text='按 Measure，查看屏幕右侧的五个测量位置。';
    else if(menu==='measure')text='按右侧 '+key.slice(-2)+'，把这一行的 '+slots[Number(key.at(-1))-1].type+' 换成 CH1 的 '+name+'。';
    else if(key==='scopeF5')text='按 F5（Previous Menu）返回上一级，核对测量项目和通道。';
    else if(key==='scopeF1')text='按 F1 将 Source 1 切到 CH1。';
    else if(key==='scopeVariable')text='向'+(action.direction>0?'右':'左')+'转动 VARIABLE，选到 '+name+'。当前选中 '+selectedType+'。';
    else text=menu==='measureList'?'按 F3 确认 '+name+'。':'按 F3 展开测量列表，找到 '+name+'。';
    return {...action,title:missing?'配置 CH1 · '+missing:'查看 Measure 读数',text,detail,alert:false,
      tag:[menu,slot,selectedType,name].join('-')};
  }
  function scopeIssue(dual=false,rawScope){
    const p=state.scopePanel;
    if(!state.scopeRunning)return {key:'run',title:'恢复实时采集',text:'按 RUN/STOP 重新采集，确认屏幕已退出 STOP 或单次等待。'};
    for(const ch of dual?[1,2]:[1]){
      const channel=p.channels[ch-1],id='ch'+ch;
      if(!state[id+'On'])return {key:id,title:'找回 CH'+ch+' 波形',text:'按 CH '+ch+' 开启通道。'};
      let soft,reason,repair;
      if(channel.coupling==='GND'){
        soft='scopeF1'; reason='正在显示接地基线';repair='按 F1 将 Coupling 从 GND 切回 DC。';
      }else if(channel.probe!==1){
        soft='scopeF2'; reason='倍率与直连探头不符';repair='按 F2 切换 Probe，直到显示 1×。当前为 '+channel.probe+'×。';
      }else if(channel.invert){
        soft='scopeF3'; reason='开启了反相显示';repair='按 F3 关闭 Invert，以免误判电路相位。';
      }else continue;
      const active=p.menu==='channel'&&p.channel===ch;
      return {key:active?soft:id,title:'CH'+ch+' '+reason,text:active?repair:'按 CH '+ch+' 打开通道菜单。'+repair,
        tag:String(channel.probe),detail:'GND 只显示基准线。探头系数应匹配实际探头，本实验台连接线的衰减为 1×。'};
    }
    const {trigger}=p;
    const {status,channels,reading}=scope.display();
    const untriggered=status==='Wait'||status==='Auto'&&(trigger.source!==1||trigger.level!==0);
    if(untriggered){
      const toCh1=trigger.source!==1;
      const next=toCh1?'scopeF1':trigger.level!==0?'scopeF4':'scopeF3';
      const text=toCh1?'按 F1 将触发源切回有信号的 CH1。':next==='scopeF4'?'按 F4 将触发电平归零，观察波形能否稳定。':'按 F3 将触发模式改成 Auto，再核对触发电平。';
      return {key:p.menu==='trigger'?next:'scopeTrigMenu',title:'检查触发条件',text:p.menu==='trigger'?text:'按 TRIGGER 区的 MENU。'+text,
        detail:'触发源必须有信号，电平应在波形最高点与最低点之间。Normal 模式下没有触发时可能仍显示上一次的波形。'};
    }
    if(Math.abs(p.hPos)>5)return {key:p.menu==='horizontal'?'scopeF2':'scopeHMenu',title:'找回水平中心',
      text:'打开 HORIZONTAL 区的 MENU，按 F2 将水平位置归零。'};
    if(channels.some(channel=>channel&&(dual||channel.id===1)&&channel.clipped))
      return {key:'auto',title:'波形超出显示范围',text:'按 AUTOSET，或增大 VOLTS/DIV 并调整垂直位置，让波形完整显示。'};
    if(rawScope?.vpp1>0 && rawScope.frequency>0 && !reading.frequency &&
       (state.timebase*10*rawScope.frequency<2 || p.hPos!==0))
      return {key:'auto',title:'屏幕内的周期不足',text:'按 AUTOSET，或调节 TIME/DIV 和水平位置，让屏幕显示至少两个完整周期。'};
    return null;
  }
  function generatorIssue(step){
    const {load,shift,selected,entry}=generator.view();
    if(step?.automation?.key==='genOn'&&!step.automation.value&&!shift)return null;
    if(load==='50Ω')return {station:'gen',key:shift?'genOn':'genShift',title:'核对发生器负载标定',
      text:shift?'按 OUTPUT 切回 High-Z，注意幅值显示的变化。':'按 Shift，再按 OUTPUT，将负载标定切回 High-Z。',
      detail:'本台按高阻输入标定。切换标定会改变面板上的幅值表示，发生器内部的输出电阻仍约为 50 Ω。'};
    if(shift)return {station:'gen',key:'genShift',title:'退出第二功能',text:'再按一次 Shift，随后按常规功能操作。'};
    if(state.genOffset){
      const key=selected!=='genOffset'?'genOffset':entry==='0'?'genUnit':entry?'genOffset':'digit0';
      return {station:'gen',key,title:'恢复零偏置',text:'按 OFST，输入 0，按 Hz/Vpp 确认偏置为 0 V。',tag:entry};
    }
    if(state.waveform==='square'&&state.genDuty!=null&&state.genDuty!==50){
      const key=selected!=='genDuty'?'genDuty':entry==='50'?'genPercent':entry==='5'?'digit0':entry?'genDuty':'digit5';
      return {station:'gen',key,title:'恢复对称方波',text:'按 DUTY，输入 50，按 % 确认，让高低电平等宽。',tag:entry};
    }
  }
  return {measureIssue,scopeIssue,generatorIssue,
    readings:required=>Object.fromEntries(required.map(type=>[type,scope.visibleReading(type,1)?.displayValue])),
    practiceIssue(key){
      if(key==='load')return generatorIssue();
      if(key==='hold')return null;
      return scopeIssue()??(key==='measure'||key==='mixed'?measureIssue(['Vrms']):null);
    }};
}

// Only called after opting into an exercise. The guide owns a full pre-exercise
// checkpoint and suppresses report writes until that checkpoint is restored.
export function seedPractice(state,key){
  const p=state.scopePanel;
  if(key==='load'){state.genLoad='50Ω';return 'gen';}
  if(key==='hold')return 'dmm';
  p.menu='measure';
  if(key==='stop'||key==='mixed')state.scopeRunning=false;
  if(key==='ground'||key==='mixed')p.channels[0].coupling='GND';
  if(key==='probe')p.channels[0].probe=10;
  if(key==='trigger')Object.assign(p.trigger,{source:1,level:100,mode:'Normal'});
  if(key==='measure'||key==='mixed'){
    for(const slot of p.slots)if(slot.type==='Vrms')slot.type='Vavg';
  }
  return 'scope';
}
