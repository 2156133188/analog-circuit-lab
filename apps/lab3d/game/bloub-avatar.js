export function createAvatar(host){
  const mark=document.createElement('span');
  mark.className='guide-status-mark';
  mark.setAttribute('aria-hidden','true');
  mark.textContent='~';
  host.append(mark);
  const glyphs={idle:'~',thinking:'?',alert:'!',notify:'✓'};
  return {
    show(value){mark.hidden=!value;},
    react(pose){mark.textContent=glyphs[pose]??'~';},
    look(){},
    dispose(){mark.remove();}
  };
}
