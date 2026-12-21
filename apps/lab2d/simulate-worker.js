import {solve} from './sim.js';

self.onmessage=({data:{revision,state}})=>{
  try {
    self.postMessage({revision,reading:solve(state)});
  } catch(error) {
    console.error(error);
    self.postMessage({revision,reading:{fault:'暂时无法求解。请检查当前接线。',dmm:null,scope:{}}});
  }
};
