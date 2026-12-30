export const defaults = Object.freeze({
  forward:'W', back:'S', left:'A', right:'D', up:'E', down:'Q',
  overview:'Home', undo:'Ctrl+Z', handout:'T', report:'J', help:'?', mute:'M', schematic:'F'
});
export const actionNames = {
  forward:'前进', back:'后退', left:'左移', right:'右移', up:'镜头上升', down:'镜头下降',
  overview:'回总览', undo:'撤销接线', handout:'实验讲义', report:'记录表', help:'操作指南', mute:'切换静音', schematic:'电路图'
};
const storageKey = 'analog-lab-shortcuts-v1';
const actions = Object.keys(defaults);
const legacyActions=actions.filter(action=>action!=='schematic');
const schematicKeys=[...'FGHBNABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789','Home','End','PageUp','PageDown'];
export const movement = actions.slice(0, 6);

export function allowedKey(action, key) {
  return typeof key === 'string' && (/^[A-Z0-9]$/.test(key) ||
    ['Home','End','PageUp','PageDown'].includes(key) ||
    (action === 'help' && key === '?') || (action === 'undo' && key === 'Ctrl+Z'));
}

export function shortcutKey(event) {
  if (event.isComposing || event.altKey) return '';
  if (event.ctrlKey || event.metaKey) {
    return !event.shiftKey && event.key.toLowerCase() === 'z' ? 'Ctrl+Z' : '';
  }
  if (/^Digit[0-9]$/.test(event.code)) return event.code.slice(-1);
  return event.key.length === 1 ? event.key.toUpperCase() : event.key;
}

export function loadShortcuts() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    const keys = Object.fromEntries(actions.map(action => [action, saved?.[action] ?? defaults[action]]));
    if(saved&&typeof saved==='object'&&!Array.isArray(saved)&&!Object.hasOwn(saved,'schematic')){
      const used=new Set(legacyActions.map(action=>keys[action]));
      if(used.size===legacyActions.length&&legacyActions.every(action=>allowedKey(action,keys[action]))){
        keys.schematic=schematicKeys.find(key=>!used.has(key));
        saveShortcuts(keys);
        return keys;
      }
    }
    if (actions.every(action => allowedKey(action, keys[action])) &&
        new Set(Object.values(keys)).size === actions.length) return keys;
  } catch {}
  return {...defaults};
}

export function saveShortcuts(keys) {
  try {
    localStorage.setItem(storageKey, JSON.stringify(keys));
    return true;
  } catch { return false; }
}

export function movementKeys(keys) {
  return [keys.forward, keys.left, keys.back, keys.right].join('、');
}
