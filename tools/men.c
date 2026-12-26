// 门级仿真与内存。clang 编成 WebAssembly。网表：每门两个输入，按次序求值。
typedef unsigned char u8;typedef unsigned int u32;typedef unsigned long long u64;
#define MG 32768
#define MF 1024
#define X(n) __attribute__((export_name(n)))
static u8 v[MG];static u32 a[MG],b[MG],when[MG],fq[MF],fd[MF],wi[256];static u8 mem[65536];static u32 out[4096],scr[1024];static u32 n,nf,g0,cyc,no,tog,halted,lastw;static u64 total;
X("v")u8*pv(){return v;}X("a")u32*pa(){return a;}X("b")u32*pb(){return b;}X("when")u32*pw(){return when;}X("fq")u32*pq(){return fq;}X("fd")u32*pd(){return fd;}X("wi")u32*pi(){return wi;}X("mem")u8*pm(){return mem;}X("out")u32*po(){return out;}X("scr")u32*ps(){return scr;}
X("init")void init(u32 N,u32 NF,u32 G0){n=N;nf=NF;g0=G0;}
X("cyc")u32 gc(){return cyc;}X("nout")u32 gn(){return no;}X("tog")u32 gt(){return tog;}X("total")double gtt(){return (double)total;}X("halted")u32 gh(){return halted;}X("lastw")u32 gl(){return lastw;}
X("reset")void reset(){for(u32 i=0;i<MG;i++)v[i]=0,when[i]=0;v[1]=1;for(u32 i=0;i<65536;i++)mem[i]=0;for(u32 i=0;i<1024;i++)scr[i]=0;cyc=no=tog=halted=0;total=0;lastw=0;}
// wi：0..31 指令，32..63 读数，64..95 地址，96..127 写数，128..131 字节掩码，132 读，133 写，134 停，136..151 pc
static u32 rd(u32 o,u32 k){u32 r=0;for(u32 i=0;i<k;i++)r|=(u32)v[wi[o+i]]<<i;return r;}
static void wr(u32 o,u32 x){for(u32 i=0;i<32;i++){u32 g=wi[o+i];u8 z=x>>i&1;if(v[g]!=z){v[g]=z;when[g]=cyc;}}}
static u32 eval(){u32 t=0;for(u32 i=g0;i<n;i++){u8 z=(u8)(1^(v[a[i]]&v[b[i]]));if(a[i]&&z!=v[i]){v[i]=z;when[i]=cyc;t++;}}return t;}
static u32 lw(u32 p){return *(u32*)(mem+(p&0xfffc));}
// 看：把这一条指令送进门里，算到稳定，不落锁
X("settle")u32 settle(){cyc++;tog=0;wr(0,lw(rd(136,16)));tog+=eval();if(v[wi[132]]){u32 p=rd(64,32);wr(32,p>>31?0:lw(p));tog+=eval();}total+=tog;return tog;}
// 落锁：时钟跳一下
X("tick")u32 tick(){if(v[wi[134]]){halted=1;return 1;}lastw=0;if(v[wi[133]]){u32 p=rd(64,32),d=rd(96,32),m=rd(128,4);if(p>>31){u32 q=p&0xffff;if(q<0x1000){if(no<4096)out[no]=d;no++;}else scr[(q>>2)&1023]=d;}else{for(u32 k=0;k<4;k++)if(m>>k&1)mem[((p&0xfffc)|k)&0xffff]=d>>(8*k);lastw=(p&0xffff)|0x10000;}}
  static u8 nx[MF];for(u32 i=0;i<nf;i++)nx[i]=v[fd[i]];for(u32 i=0;i<nf;i++)if(v[fq[i]]!=nx[i]){v[fq[i]]=nx[i];when[fq[i]]=cyc;total++;}return 0;}
X("run")u32 run(u32 k){while(k--){if(tick())return 1;settle();}return 0;}
