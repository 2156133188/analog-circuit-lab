const keys=(buttons)=>buttons.map(([action,label])=>`<button type="button" data-action="${action}">${label}</button>`).join('');
const knob=(action,label)=>`<div class="knob-unit"><button type="button" class="dial" data-dial="${action}" aria-label="${label}"><i></i></button><span>${label}</span></div>`;
const port=(id,label,look='bnc')=>`<label class="instrument-port"><button type="button" class="port ${look}" data-port="${id}" aria-label="${label}" title="${label}"></button><span>${label}</span></label>`;
const scales=[.002,.005,.01,.02,.05,.1,.2,.5,1,2,5,10];
const times=[.00002,.00005,.0001,.00025,.0005,.001,.0025,.005,.01,.025];
const steps=(list,current,direction)=>list[Math.max(0,Math.min(list.length-1,list.indexOf(current)+direction))];
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const volts=number=>number<1?`${Number((number*1000).toFixed(2))} mV`:`${Number(number.toFixed(3))} V`;
const seconds=number=>number<.001?`${number*1e6} µs`:`${number*1e3} ms`;
const frequency=number=>number>=1000?`${Number((number/1000).toFixed(4))} kHz`:`${Number(number.toFixed(2))} Hz`;

export function mountInstruments(root,{getState,change,port:connect}){
  root.innerHTML=`
    <section class="instrument scope" aria-label="GDS-1102A-U 示波器">
      <header class="instrument-head"><strong>GW INSTEK</strong><span>GDS-1102A-U</span><small>100 MHz · Digital Storage Oscilloscope</small></header>
      <div class="scope-main">
        <div class="scope-monitor"><canvas aria-label="示波器波形"></canvas></div>
        <div class="scope-soft">${keys([1,2,3,4,5].map(i=>['soft'+i,'F'+i]))}</div>
        <div class="scope-controls">
          <div class="scope-system">${keys([['measure','Measure'],['cursor','Cursor'],['acquire','Acquire'],['display','Display'],['auto','Auto Set'],['run','Run/Stop']])}</div>
          <div class="dial-grid">
            <div><span>VERTICAL</span>${knob('pos1','POSITION')}${keys([['ch1','CH 1']])}${knob('scale1','VOLTS/DIV')}</div>
            <div><span>VERTICAL</span>${knob('pos2','POSITION')}${keys([['ch2','CH 2']])}${knob('scale2','VOLTS/DIV')}</div>
            <div><span>HORIZONTAL</span>${knob('time','TIME/DIV')}${keys([['horizontal','Menu']])}</div>
            <div><span>TRIGGER</span>${knob('level','LEVEL')}${keys([['trigger','Menu']])}</div>
          </div>
        </div>
      </div>
      <div class="instrument-foot scope-foot"><button class="rocker" type="button" data-action="scope-power" aria-label="示波器开关">⏻</button><span class="memory">MemoryPrime<br>2 MEGA</span><span class="receptacle" title="USB Host"></span><span class="slot" title="SD"></span><div class="scope-ports">${port('ch1+','CH1 探头')}${port('ch1-','CH1 地夹','clip')}${port('ch2+','CH2 探头')}${port('ch2-','CH2 地夹','clip')}</div></div>
    </section>
    <section class="instrument generator" aria-label="AFG-2005 函数发生器">
      <header class="instrument-head"><strong>GW INSTEK</strong><span>AFG-2005</span><small>5 MHz Arbitrary Function Generator</small></header>
      <div class="generator-main">
        <div class="generator-left">
          <div class="generator-lcd">
            <div class="lcd-legend"><span data-lcd-wave></span><span data-lcd-load></span></div>
            <div class="lcd-row"><label for="gen-freq">FREQ</label><input id="gen-freq" type="number" min=".1" max="5000000" step="any" aria-label="发生器频率 Hz"><span>Hz</span></div>
            <div class="lcd-row"><label for="gen-vpp">AMPL</label><input id="gen-vpp" type="number" min=".001" max="20" step="any" aria-label="发生器幅值 Vpp"><span>Vpp</span></div>
            <div class="lcd-row"><label for="gen-offset">OFST</label><input id="gen-offset" type="number" min="-10" max="10" step="any" aria-label="发生器偏移 V"><span>V</span></div>
            <div data-lcd-output></div>
          </div>
          <div class="generator-soft">${keys([['func','FUNC'],['field-frequency','FREQ'],['field-vpp','AMPL'],['field-offset','OFST']])}</div>
        </div>
        <div class="generator-right">
          <div class="waves">${keys([['hz','Hz / Vpp'],['khz','kHz / Vrms'],['mhz','MHz'],['enter','Enter']])}</div>
          <div class="entry-zone"><div class="number-pad">${keys('789456123.0−'.split('').map(d=>['number-'+d,d]))}</div>
          ${knob('generator','调节')}</div>
          <div class="output-row">${keys([['shift','Shift'],['gen-output','Output']])}${port('gen+','MAIN')}${port('gen-','地夹','clip')}</div>
        </div>
      </div>
    </section>`;
  const canvas=root.querySelector('canvas'), ctx=canvas.getContext('2d');
  const fields={frequency:root.querySelector('#gen-freq'),vpp:root.querySelector('#gen-vpp'),offset:root.querySelector('#gen-offset')};
  const scalesFor={scale1:scales,scale2:scales,time:times};
  const channelColors=['#f3c744','#72ccec'];
  let field='frequency',entry='',shift=false,menu='measure',channel=1,reading={},frozen=null,angle=new Map(),previousState=getState();
  const action=name=>root.querySelector('[data-action="'+name+'"]');
  const label=(name,value)=>{root.querySelector('[data-lcd-'+name+']').textContent=value;};
  function writeField(value){
    const gen=getState().gen,high=gen.load==='high-z';
    const limits={frequency:[.1,5e6],vpp:[high?.002:.001,high?20:10],offset:[high?-10:-5,high?10:5]};
    if(!Number.isFinite(value))return;
    const normalized=clamp(value,...limits[field]);
    if(field==='vpp'||field==='offset'){
      const maximum=high?10:5;
      const half=(field==='vpp'?normalized:gen.vpp)/2;
      const offset=field==='offset'?normalized:gen.offset;
      change('gen',{[field]:normalized,offset:clamp(offset,-maximum+half,maximum-half)});
    }else change('gen',{frequency:normalized});
  }
  for(const [key,input] of Object.entries(fields)){
    input.addEventListener('focus',()=>{field=key;entry='';});
    input.addEventListener('change',()=>{field=key;if(input.value.trim())writeField(Number(input.value));update(reading);});
    input.addEventListener('keydown',event=>{if(event.key==='Enter')input.blur();});
  }
  function specifyMenu(name){
    menu=name;
    update(reading);
  }
  function soft(index){
    const scope=getState().scope;
    const compare=['DC','AC','GND'];
    if(menu==='channel'){
      if(index===1)change('scope',{['coupling'+channel]:compare[(compare.indexOf(scope['coupling'+channel])+1)%3]});
      if(index===2)change('scope',{['probe'+channel]:scope['probe'+channel]===1?10:1});
      if(index===3)change('scope',{['ch'+channel]:!scope['ch'+channel]});
    }else if(menu==='trigger'){
      if(index===1)change('scope',{source:scope.source===1?2:1});
      if(index===2)change('scope',{edge:scope.edge==='rising'?'falling':'rising'});
      if(index===3)change('scope',{level:0});
    }else if(index===5)specifyMenu('measure');
  }
  function dial(key,direction){
    const {gen,scope}=getState();
    const memory=angle.get(key)??0;
    angle.set(key,memory+direction*13);
    if(key==='generator'){
      const v=gen[field];
      const increment=field==='frequency'?Math.max(.1,10**(Math.floor(Math.log10(v))-1)):.01;
      writeField(Number((v+increment*direction).toPrecision(8)));
    }else if(scalesFor[key])change('scope',{[key]:steps(scalesFor[key],scope[key],direction)});
    else if(key==='level')change('scope',{level:scope.level+direction*scope['scale'+scope.source]*.2});
    else change('scope',{[key]:clamp((scope[key]??0)+direction*.25,-4,4)});
    update(reading);
  }
  for(const control of root.querySelectorAll('[data-dial]')){
    const key=control.dataset.dial;
    let y=null,moved=false;
    control.addEventListener('pointerdown',e=>{if(e.button===0){y=e.clientY;moved=false;control.setPointerCapture(e.pointerId);}});
    control.addEventListener('pointermove',e=>{
      const difference=y===null?0:y-e.clientY;
      if(Math.abs(difference)>=12){dial(key,Math.sign(difference));y=e.clientY;moved=true;}
    });
    control.addEventListener('pointerup',()=>{y=null;});
    control.addEventListener('pointercancel',()=>{y=null;moved=false;});
    control.addEventListener('click',e=>{
      if(moved){moved=false;return;}
      const r=control.getBoundingClientRect();
      dial(key,e.detail&&e.clientX<r.left+r.width/2?-1:1);
    });
    control.addEventListener('wheel',e=>{e.preventDefault();dial(key,Math.sign(-e.deltaY));},{passive:false});
    control.addEventListener('keydown',e=>{
      if(!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key))return;
      e.preventDefault();dial(key,['ArrowUp','ArrowRight'].includes(e.key)?1:-1);
    });
  }
  root.addEventListener('click',event=>{
    const button=event.target.closest('button');
    if(!button)return;
    if(button.dataset.port){connect(button.dataset.port,event);return;}
    const name=button.dataset.action;
    if(!name)return;
    const {gen,scope}=getState();
    if(['hz','khz','mhz','enter'].includes(name)){
      if(entry&&entry!=='-'&&entry!=='.'){
        const units=field==='frequency'?{hz:1,khz:1000,mhz:1e6,enter:1}:
          {hz:1,khz:gen.waveform==='square'?2:gen.waveform==='triangle'?2*Math.sqrt(3):2*Math.SQRT2,enter:1};
        if(units[name])writeField(Number(entry)*units[name]);
      }
      entry='';update(reading);return;
    }
    if(name.startsWith('number-')){
      const digit=name.slice(7).replace('−','-');
      if(digit==='-')entry=entry.startsWith('-')?entry.slice(1):'-'+entry;
      else if(entry.length<11&&(digit!=='.'||!entry.includes('.')))entry+=digit;
    }else if(name.startsWith('field-')){
      field=name.slice(6);fields[field].focus();fields[field].select();
    }else{
      entry='';
      if(name==='shift')shift=!shift;
      else if(name==='gen-output'){
        if(shift){
          const high=gen.load==='high-z',ratio=high?.5:2;
          change('gen',{load:high?'50':'high-z',vpp:gen.vpp*ratio,offset:gen.offset*ratio});shift=false;
        }else change('gen',{on:!gen.on});
      }else if(name==='func'){
        const waves=['sine','square','triangle','ramp'];
        change('gen',{waveform:waves[(waves.indexOf(gen.waveform)+1)%waves.length]});
      }
      else if(name.startsWith('soft'))soft(Number(name.slice(4)));
      else if(name==='scope-power'){frozen=null;change('scope',{power:scope.power===false,running:true});}
      else if(name==='run'){
        frozen=scope.running?reading.scope:null;
        change('scope',{running:!scope.running});
      }else if(name==='ch1'||name==='ch2'){channel=Number(name.slice(2));specifyMenu('channel');}
      else if(name==='auto'){
        const current=reading.scope??{}, good=current.frequency;
        const suggest=vpp=>scales.find(s=>s*5>vpp)??5;
        change('scope',{time:good?(times.find(t=>t>=.24/good)??times.at(-1)):scope.time,
          scale1:current.vpp1>0?suggest(current.vpp1):scope.scale1,
          scale2:current.vpp2>0?suggest(current.vpp2):scope.scale2,pos1:0,pos2:0,level:0,running:true});
        frozen=null;
      }else specifyMenu(name);
    }
    update(reading);
  });
  function update(value){
    reading=value;
    if(previousState!==getState()){
      previousState=getState();frozen=null;angle.clear();shift=false;entry='';menu='measure';field='frequency';
      for(const dial of root.querySelectorAll('[data-dial]'))dial.style.removeProperty('--angle');
    }
    const {gen,scope}=getState();
    for(const [key,input] of Object.entries(fields))if(document.activeElement!==input)input.value=Number(gen[key].toPrecision(9));
    const symbols={sine:'∿ 正弦',square:'⊓ 方波',triangle:'△ 三角',ramp:'◿ 斜波'};
    label('wave',symbols[gen.waveform]);label('load',gen.load==='50'?'50 Ω':'High-Z');
    label('output',entry?'输入 '+entry+' · 按单位或 Enter':gen.on?'● OUTPUT ON':'○ STANDBY');
    for(const [name,on] of [['shift',shift],['gen-output',gen.on],['ch1',scope.ch1],['ch2',scope.ch2],
      ['run',scope.running],['scope-power',scope.power!==false]])action(name).setAttribute('aria-pressed',String(on));
    for(const [key,degrees] of angle)root.querySelector('[data-dial="'+key+'"]').style.setProperty('--angle',degrees+'deg');
    draw();
  }
  function draw(){
    const {scope}=getState(),data=(!scope.running&&frozen?frozen:reading.scope)??{};
    const rect=canvas.getBoundingClientRect();
    const ratio=Math.min(devicePixelRatio||1,2);
    const pixels=[Math.round(rect.width*ratio),Math.round(rect.height*ratio)];
    if(!pixels.every(Boolean))return;
    if(canvas.width!==pixels[0]||canvas.height!==pixels[1]){[canvas.width,canvas.height]=pixels;}
    const w=440,h=285;ctx.setTransform(canvas.width/w,0,0,canvas.height/h,0,0);
    ctx.fillStyle='#111a1f';ctx.fillRect(0,0,w,h);
    if(scope.power===false)return;
    const pad=16,top=33,width=408,height=197,mid=top+height/2;
    ctx.font='13px Consolas, monospace';
    function print(text,x,y,color='#bbc7c7'){ctx.fillStyle=color;ctx.fillText(text,x,y);}
    print(!scope.running?'STOP':data.triggered?'Trig’d':'AUTO',16,19,!scope.running?'#ff8a80':'#a7ddae');
    print('M '+seconds(scope.time)+'/div',102,19);print(data.frequency?frequency(data.frequency):'—',315,19);
    ctx.strokeStyle='#4b626b';ctx.lineWidth=1;ctx.setLineDash([2,4]);
    ctx.beginPath();
    for(let i=0;i<=10;i++){const x=pad+width*i/10;ctx.moveTo(x,top);ctx.lineTo(x,top+height);}
    for(let i=0;i<=8;i++){const y=top+height*i/8;ctx.moveTo(pad,y);ctx.lineTo(pad+width,y);}
    ctx.stroke();ctx.setLineDash([]);
    ctx.strokeStyle='#849599';ctx.strokeRect(pad,top,width,height);
    ctx.save();ctx.beginPath();ctx.rect(pad,top,width,height);ctx.clip();
    for(const i of [1,2]){
      const y=data['ch'+i];
      if(!scope['ch'+i]||!y?.length)continue;
      ctx.strokeStyle=channelColors[i-1];ctx.lineWidth=1.65;
      ctx.beginPath();
      y.forEach((v,n)=>{
        const x=pad+n*width/(y.length-1);
        const yy=mid-height/8*(v/scope['scale'+i]+(scope['pos'+i]??0));
        if(n===0)ctx.moveTo(x,yy);else ctx.lineTo(x,yy);
      });
      ctx.stroke();
    }
    if(menu==='cursor'){
      ctx.setLineDash([5,4]);ctx.strokeStyle='#d1d6ce';ctx.beginPath();
      for(const x of [pad+width*.25,pad+width*.75]){ctx.moveTo(x,top);ctx.lineTo(x,top+height);}
      ctx.stroke();
    }
    ctx.restore();
    const shown=i=>scope['ch'+i]&&Number.isFinite(data['vpp'+i])?volts(data['vpp'+i])+'pp':'—';
    print('1  '+volts(scope.scale1)+'  '+shown(1),16,251,channelColors[0]);
    print('2  '+volts(scope.scale2)+'  '+shown(2),220,251,channelColors[1]);
    const detail={
      channel:`CH${channel} · F1 ${scope['coupling'+channel]} · F2 ${scope['probe'+channel]}× · F3 显示`,
      trigger:`F1 CH${scope.source} · F2 ${scope.edge==='rising'?'上升沿':'下降沿'} · F3 归零`,
      cursor:'Δt '+seconds(scope.time*5),horizontal:'时基 '+seconds(scope.time)+'/div',
      acquire:'采样 · 实时',display:'Y–T · 双通道',measure:'自动测量 · 峰峰值'
    };
    print(detail[menu]??'',16,273);
  }
  new ResizeObserver(draw).observe(canvas);
  return {update};
}
