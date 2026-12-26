// 量一次乘法要多走几步、多翻几个门
const M=require('./men-node.js')(),c=require('../assets/cpu.js');
const run=p=>{const r=c.compileZh(p);M.load(r.code);M.W.run(3e7);return[M.W.cyc(),M.W.total(),M.outs()]};
const a=run('甲=0\n和=0\n当 甲<500 {\n和=和+(甲%7+90)*(甲%5+100)\n甲=甲+1\n}\n打印 和'),b=run('甲=0\n和=0\n当 甲<500 {\n和=和+(甲%7+90)+(甲%5+100)\n甲=甲+1\n}\n打印 和');
console.log(a,b,'一次乘法多花',(a[0]-b[0])/500,'步',(a[1]-b[1])/500,'次翻转');
