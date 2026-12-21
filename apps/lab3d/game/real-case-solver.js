importScripts('../vendor/circuit.js');
const solver=import('./real-case-circuit.js');
self.onmessage=async event=>{
  const {generation,net}=event.data;
  try {
    const {solveCase}=await solver;
    self.postMessage({generation,reading:solveCase(net,self.CircuitLab)});
  }catch(error){
    self.postMessage({generation,reading:{...net.reading,fault:'电路求解出错：'+error.message}});
  }
};
