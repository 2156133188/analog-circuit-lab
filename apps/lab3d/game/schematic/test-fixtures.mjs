import {readFileSync} from 'node:fs';
import {analogCaseData} from '../analog-case-data.js';
import {createTopology,snapshotTopology} from './topology.js';

const read=path=>JSON.parse(readFileSync(new URL('../assets/'+path,import.meta.url),'utf8'));
const geometry=read('analog-v2/geometry.json');
export function box(course,patches=[],leads={},settings={},state={}){
  const panel=analogCaseData(course==='00'?'01':course,geometry,read('real-case/kits/'+(course==='00'?'01':course)+'.json'));
  return snapshotTopology(createTopology(course,{schematicBackend:'analog-v2',targets:panel.ports,terminal:panel.terminal,
    schematicAliases:panel.lookup,schematicParts:[...panel.passives,...panel.pots],snapshotCase:()=>({patches,settings})}),{leads,...state});
}
