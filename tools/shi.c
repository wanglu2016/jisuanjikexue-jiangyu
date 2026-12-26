// 写诗的小模型：一次走一个字，记住前面算过的（KV 缓存）。同一份代码编成 WebAssembly 给网页用，也编成本机程序做统计。
#define D 192
#define L 5
#define H 6
#define V 4096
#define T 66
#define HD (D/H)
#ifdef __wasm__
#define X(n) __attribute__((export_name(n)))
static float sqrtf_(float x){return __builtin_sqrtf(x);}
#else
#define X(n)
#include <math.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#define sqrtf_ sqrtf
#endif
static float E[V][D],P[T][D],A[L][D],Q[L][D][3*D],O[L][D][D],B[L][D],U[L][D][4*D],W[L][4*D][D],G[D];
static float K_[L][T][H][HD],V_[L][T][H][HD];
static int off[L][H];static float logit[V],lens[V],att[L][H][T],act[L][4*D],hs[L+1][D],xin[V];
#ifdef __wasm__
static signed char qz[3200000];static float sc[16384];static int nq;
X("qz")signed char*pqz(){return qz;}X("sc")float*psc(){return sc;}
#endif
X("off")int*pof(){return &off[0][0];}X("logit")float*pl(){return logit;}X("lens")float*pn(){return lens;}X("att")float*pat(){return &att[0][0][0];}X("act")float*pac(){return &act[0][0];}X("emb")float*pe(){return &E[0][0];}
static float ex(float x){if(x<-60)return 0;union{float f;int i;}u;float t=x*1.44269504f;int n=(int)(t<0?t-1:t);float f=t-n;/* 2^f，f∈[0,1) */float r=1+f*(0.69314718f+f*(0.24022651f+f*(0.05550411f+f*(0.00961813f+f*0.00133336f))));u.f=r;u.i+=n<<23;return u.f;}
static void rms(const float*x,const float*g,float*y){float s=0;for(int i=0;i<D;i++)s+=x[i]*x[i];s=1/sqrtf_(s/D+1e-6f);for(int i=0;i<D;i++)y[i]=x[i]*g[i]*s;}
static void mv(const float*x,const float*M,int in,int out,float*y){for(int j=0;j<out;j++)y[j]=0;for(int i=0;i<in;i++){float a=x[i];if(a==0)continue;const float*m=M+i*out;for(int j=0;j<out;j++)y[j]+=a*m[j];}}
static void head(const float*h,float*out){float n[D];rms(h,G,n);for(int v=0;v<V;v++){float s=0;const float*e=E[v];for(int i=0;i<D;i++)s+=n[i]*e[i];out[v]=s;}}
X("step")void step(int tok,int pos){float h[D],n[D],q[3*D],z[D],y[D];for(int i=0;i<D;i++)h[i]=(E[tok][i]+P[pos][i])*8;for(int i=0;i<D;i++)hs[0][i]=h[i];
 for(int l=0;l<L;l++){rms(h,A[l],n);mv(n,&Q[l][0][0],D,3*D,q);for(int k=0;k<H;k++){const float*qq=q+k*3*HD;for(int i=0;i<HD;i++){K_[l][pos][k][i]=qq[HD+i];V_[l][pos][k][i]=qq[2*HD+i];}
   float a[T],mx=-1e9;for(int t=0;t<=pos;t++){float s=0;for(int i=0;i<HD;i++)s+=qq[i]*K_[l][t][k][i];a[t]=s*0.1767767f;if(a[t]>mx)mx=a[t];}float su=0;for(int t=0;t<=pos;t++){a[t]=ex(a[t]-mx);su+=a[t];}for(int i=0;i<HD;i++)z[k*HD+i]=0;for(int t=0;t<=pos;t++){float w=a[t]/su;att[l][k][t]=w;for(int i=0;i<HD;i++)z[k*HD+i]+=w*V_[l][t][k][i];}if(off[l][k])for(int i=0;i<HD;i++)z[k*HD+i]=0;}
  mv(z,&O[l][0][0],D,D,y);for(int i=0;i<D;i++)h[i]+=y[i];rms(h,B[l],n);mv(n,&U[l][0][0],D,4*D,act[l]);for(int i=0;i<4*D;i++){float a=act[l][i]>0?act[l][i]:0;act[l][i]=a*a;}mv(act[l],&W[l][0][0],4*D,D,y);for(int i=0;i<D;i++)h[i]+=y[i];for(int i=0;i<D;i++)hs[l+1][i]=h[i];}
 head(h,logit);}
X("look")void look(int l){head(hs[l],lens);}
#ifdef __wasm__
static void dq(float*w,int r,int c){static int o,s;if(r==0){o=s=0;return;}for(int i=0;i<r;i++){float k=sc[s++];for(int j=0;j<c;j++)w[i*c+j]=qz[o++]*k;}}
X("load")void load(){dq(0,0,0);dq(&E[0][0],V,D);dq(&P[0][0],T,D);for(int l=0;l<L;l++){dq(A[l],1,D);dq(&Q[l][0][0],D,3*D);dq(&O[l][0][0],D,D);dq(B[l],1,D);dq(&U[l][0][0],D,4*D);dq(&W[l][0][0],4*D,D);}dq(G,1,D);}
#else
// 用法：shi 权重.bin 每体几首 温度 种子 [开头的字编号...]；输出每首的编号
int main(int c,char**v){FILE*f=fopen(v[1],"rb");int k=0;k+=fread(E,4,V*D,f);k+=fread(P,4,T*D,f);for(int l=0;l<L;l++){k+=fread(A[l],4,D,f);k+=fread(Q[l],4,3*D*D,f);k+=fread(O[l],4,D*D,f);k+=fread(B[l],4,D,f);k+=fread(U[l],4,4*D*D,f);k+=fread(W[l],4,4*D*D,f);}k+=fread(G,4,D,f);fclose(f);
 int n=atoi(v[2]);float te=atof(v[3]);srand48(atoi(v[4]));int only=c>5?atoi(v[5]):-1;char*of=getenv("OFF");if(of)for(char*q=strtok(of,",");q;q=strtok(0,",")){int z=atoi(q);off[z/H][z%H]=1;}int wa=getenv("ATT")!=0;static double sm[L][H];long ns=0;/* ATT：量每只眼睛在要押韵时看上一个韵脚的多少 */
 for(int ty=0;ty<4;ty++){if(only>=0&&ty!=only)continue;for(int s=0;s<n;s++){int t=ty,mx[4]={26,34,50,66};printf("%d",ty);for(int p=0;p<mx[ty]-1;p++){step(t,p);if(wa){int m=(ty%2?8:6);int j=p/m;/* p 是要写的位置之前那一格；下一个是第 j 句最后一字 */if(p%m==m-2&&j%2==1&&j>=3){for(int l=0;l<L;l++)for(int h=0;h<H;h++)sm[l][h]+=att[l][h][(j-2)*m+m-1];ns++;}}if(p+6<c&&c>6){t=atoi(v[p+6]);printf(" %d",t);continue;}if(te<=0){int b=0;for(int i=1;i<V;i++)if(logit[i]>logit[b])b=i;t=b;}else{float m=-1e9;for(int i=0;i<V;i++)if(logit[i]>m)m=logit[i];double su=0;static double pr[V];for(int i=0;i<V;i++)su+=pr[i]=exp((logit[i]-m)/te);double r=drand48()*su;t=V-1;for(int i=0;i<V;i++){r-=pr[i];if(r<0){t=i;break;}}}printf(" %d",t);if(t==6)break;}printf("\n");}}if(wa){for(int l=0;l<L;l++){for(int h=0;h<H;h++)fprintf(stderr,"%.2f ",sm[l][h]/ns);fprintf(stderr,"\n");}}}
#endif
