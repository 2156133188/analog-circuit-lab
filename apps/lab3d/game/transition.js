export function createNavigation(){
  let id=0, active, current, queue=Promise.resolve();
  const key=target=>JSON.stringify(target);
  function check(request){request.signal.throwIfAborted();}
  return {
    begin(to,{force=false}={}){
      if(key(to)===key(active?.to??current)&&!force)return null;
      if(active){active.phase='CANCELLED';active.controller.abort();}
      const controller=new AbortController();
      active={id:++id,from:current,to,controller,signal:controller.signal,
        phase:'COVERING',committed:false,paintConfirmed:false,startedAt:performance.now()};
      return active;
    },
    owns:request=>active===request,
    serialize(request,work){
      const next=queue.then(()=>{check(request);return work();});
      queue=next.catch(()=>{});
      return next;
    },
    complete(request){
      if(active!==request)return;
      current=request.to;
      request.phase=current.screen.toUpperCase();
      active=null;
    },
    fail(request,recovery){
      if(active!==request)return;
      request.phase='ERROR';
      request.controller.abort();
      current=recovery;
      active=null;
    }
  };
}

export function createFirstPaint(id,signal){
  let resolve,reject,settled=false;
  const firstPaint=new Promise((yes,no)=>{resolve=yes;reject=no;});
  // A session can be superseded before enter() returns it to the caller.
  void firstPaint.catch(()=>{});
  const abort=()=>{settled=true;reject(signal.reason);};
  if(signal?.aborted)abort();
  else signal?.addEventListener('abort',abort,{once:true});
  return {id,firstPaint,confirm(transitionId){
    if(settled||transitionId!==id)return false;
    settled=true;
    signal?.removeEventListener('abort',abort);
    resolve();
    return true;
  }};
}

export function foregroundClock(now=()=>performance.now(),visible=true){
  let began=visible?now():null, accumulated=0;
  return {
    elapsed:()=>accumulated+(began===null?0:now()-began),
    setVisible(value){
      if(value&&began===null)began=now();
      if(!value&&began!==null){accumulated+=now()-began;began=null;}
    }
  };
}

export function paintOpportunity(signal){
  return new Promise((resolve,reject)=>{
    if(signal.aborted){reject(signal.reason);return;}
    let frame=requestAnimationFrame(()=>{frame=requestAnimationFrame(()=>{
      signal.removeEventListener('abort',abort);
      resolve();
    });});
    function abort(){cancelAnimationFrame(frame);reject(signal.reason);}
    signal.addEventListener('abort',abort,{once:true});
  });
}

export function createTransitionView(overlay,regions){
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  let animation;
  const stop=()=>{
    const opacity=overlay.hidden?'0':getComputedStyle(overlay).opacity;
    animation?.cancel();
    animation=null;
    overlay.style.opacity=opacity;
  };
  async function opacity(value,duration,signal){
    stop();
    overlay.hidden=false;
    const from=Number(overlay.style.opacity);
    overlay.style.opacity=value;
    if(reduce.matches||from===value)return;
    const running=animation=overlay.animate([{opacity:from},{opacity:value}],{
      duration,easing:getComputedStyle(overlay).getPropertyValue('--ease-out').trim()||'ease-out'
    });
    const abort=()=>{
      if(animation===running)stop();
    };
    signal.addEventListener('abort',abort,{once:true});
    try{await running.finished;}
    finally{
      signal.removeEventListener('abort',abort);
      if(animation===running)animation=null;
    }
  }
  return {
    get reduced(){return reduce.matches;},
    block(value){for(const region of regions)region.inert=value;},
    cover:(signal,duration=110)=>opacity(1,duration,signal),
    async reveal(signal,duration=180,valid=()=>true){
      await opacity(0,duration,signal);
      signal.throwIfAborted();
      if(!valid()){overlay.style.opacity='1';return false;}
      overlay.hidden=true;
      return true;
    }
  };
}
