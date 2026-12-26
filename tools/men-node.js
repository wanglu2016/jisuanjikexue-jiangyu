// 把网表装进仿真器；网页和测试共用同一段装法（见 assets/ta.js）
const fs=require('fs'),path=require('path');const cpu=require('../assets/cpu.js');
module.exports=function(){const N=cpu.buildCPU();const W=new WebAssembly.Instance(new WebAssembly.Module(fs.readFileSync(path.join(__dirname,'out/men.wasm')))).exports;return{N,W,...cpu.wire(N,W)}};
