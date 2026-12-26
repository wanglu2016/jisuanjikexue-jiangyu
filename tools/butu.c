// 布图与布线。输入 out/net.txt，输出 out/place.txt、out/route.txt
// 1 切块：切分树 + 模拟退火（柯克帕特里克 1983；王、刘 1986），让断线短、块不太扁
// 2 布线：两层金属，横走一层、竖走一层，迷宫扩展（李 1961）加 A*（1968），拥挤处涨价重走（PathFinder 1995）
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <math.h>
#include <stdint.h>
static uint64_t S=88172645463325252ull;static inline uint64_t R(){S^=S<<13;S^=S>>7;S^=S<<17;return S;}
static inline double U(){return (R()>>11)*(1.0/9007199254740992.0);}
#define MX 64
typedef struct{double x,y,w,h;}Rect;
// 切分树：内部节点 n..2n-2，叶 0..n-1
typedef struct{int n,l[2*MX],r[2*MX],p[2*MX],cut[2*MX],root;}Tree;
static double A[2*MX];
static double fillA(Tree*t,int v){if(v<t->n)return A[v];return A[v]=fillA(t,t->l[v])+fillA(t,t->r[v]);}
static void lay(Tree*t,int v,double x,double y,double w,double h,Rect*o){
  if(v<t->n){o[v]=(Rect){x,y,w,h};return;}double f=A[t->l[v]]/A[v];
  if(t->cut[v]){lay(t,t->l[v],x,y,w*f,h,o);lay(t,t->r[v],x+w*f,y,w*(1-f),h,o);}
  else{lay(t,t->l[v],x,y,w,h*f,o);lay(t,t->r[v],x,y+h*f,w,h*(1-f),o);}}
static void rnd(Tree*t,int n){t->n=n;int L[MX],m=n;for(int i=0;i<n;i++)L[i]=i;int k=n;while(m>1){int a=R()%m,x=L[a];L[a]=L[--m];int b=R()%m,y=L[b];t->l[k]=x;t->r[k]=y;t->p[x]=t->p[y]=k;t->cut[k]=R()&1;L[b]=k++;}t->root=L[0];t->p[t->root]=-1;}
static int anc(Tree*t,int a,int b){while(b>=0){if(b==a)return 1;b=t->p[b];}return 0;}
static void swp(Tree*t,int a,int b){int pa=t->p[a],pb=t->p[b];if(pa<0||pb<0)return;int*sa=t->l[pa]==a?&t->l[pa]:&t->r[pa],*sb=t->l[pb]==b?&t->l[pb]:&t->r[pb];*sa=b;*sb=a;t->p[a]=pb;t->p[b]=pa;}
// 引脚：叶 i 与外部固定点或另一叶
typedef struct{int a,b;double x,y,w;}Pin; // b<0 → 固定点
static double cost(Rect*o,int n,Pin*P,int np,double asp,double target){double c=0;for(int i=0;i<np;i++){double x=o[P[i].a].x+o[P[i].a].w/2,y=o[P[i].a].y+o[P[i].a].h/2,X,Y;if(P[i].b<0){X=P[i].x;Y=P[i].y;}else{X=o[P[i].b].x+o[P[i].b].w/2;Y=o[P[i].b].y+o[P[i].b].h/2;}c+=P[i].w*(fabs(x-X)+fabs(y-Y));}
  double e=0;for(int i=0;i<n;i++){double r=o[i].w/o[i].h/target;if(r<1)r=1/r;double d=r-1.35;if(d>0)e+=d*d;}return c+asp*e;}
static void anneal(int n,double*ar,Rect box,Pin*P,int np,Rect*out,long it,double asp,double target){
  if(n==1){out[0]=box;return;}Tree t,b;Rect o[MX];double best=1e300;
  for(int rep=0;rep<3;rep++){rnd(&t,n);for(int i=0;i<n;i++)A[i]=ar[i];fillA(&t,t.root);lay(&t,t.root,box.x,box.y,box.w,box.h,o);double c=cost(o,n,P,np,asp,target);
    double s=0;for(int i=0;i<200;i++){Tree q=t;for(int j=0;j<n;j++){int a=R()%(2*n-1),bb=R()%(2*n-1);if(a!=bb&&!anc(&t,a,bb)&&!anc(&t,bb,a))swp(&t,a,bb);}fillA(&t,t.root);lay(&t,t.root,box.x,box.y,box.w,box.h,o);s+=cost(o,n,P,np,asp,target);t=q;}
    double T0=s/200*.3+1e-9,T1=T0*1e-5;fillA(&t,t.root);
    for(long i=0;i<it;i++){double T=T0*pow(T1/T0,(double)i/it);Tree q=t;int k=R()%4;
      if(k==0){int v=n+R()%(n-1);t.cut[v]^=1;}else if(k==1){int v=n+R()%(n-1);int z=t.l[v];t.l[v]=t.r[v];t.r[v]=z;}else{int a=R()%(k==2?n:2*n-1),bb=R()%(k==2?n:2*n-1);if(a==bb||anc(&t,a,bb)||anc(&t,bb,a))continue;swp(&t,a,bb);fillA(&t,t.root);}
      lay(&t,t.root,box.x,box.y,box.w,box.h,o);double c2=cost(o,n,P,np,asp,target);if(c2<=c||U()<exp((c-c2)/T)){c=c2;if(c<best){best=c;memcpy(out,o,sizeof(Rect)*n);}}else{t=q;fillA(&t,t.root);}}}
}
#define NC 600
#define NG 40
#define NE 1200
int N,G,E,cg[NC],ea[NE],eb[NE];double ca[NC];Rect gr[NG],cr[NC];
// ---- 布线
#define W 1200
#define H 780
static uint8_t occ[2][H][W];static float hist[2][H][W];static float dist_[2*H*W];static int from_[2*H*W];static int stamp[2*H*W],st=0;static uint8_t intree[2*H*W];
typedef struct{float f;int v;}Hp;static Hp hp[8000000];static int hn;
static void push(float f,int v){int i=hn++;while(i&&hp[(i-1)/2].f>f){hp[i]=hp[(i-1)/2];i=(i-1)/2;}hp[i]=(Hp){f,v};}
static Hp pop(){Hp r=hp[0],x=hp[--hn];int i=0;for(;;){int c=2*i+1;if(c>=hn)break;if(c+1<hn&&hp[c+1].f<hp[c].f)c++;if(hp[c].f>=x.f)break;hp[i]=hp[c];i=c;}hp[i]=x;return r;}
#define ID(z,y,x) ((z)*H*W+(y)*W+(x))
int main(){FILE*f=fopen("out/net.txt","r");if(fscanf(f,"%d %d %d",&N,&G,&E)!=3)return 1;for(int i=0;i<N;i++)if(fscanf(f,"%d %lf",&cg[i],&ca[i])!=2)return 1;for(int i=0;i<E;i++)if(fscanf(f,"%d %d",&ea[i],&eb[i])!=2)return 1;fclose(f);
  double DW=W,DH=H;double ga[NG]={0},tot=0;for(int i=0;i<N;i++)ga[cg[i]]+=ca[i],tot+=ca[i];
  static double M[NG][NG];for(int i=0;i<E;i++)if(cg[ea[i]]!=cg[eb[i]])M[cg[ea[i]]][cg[eb[i]]]++;
  Pin P[NE];int np=0;for(int i=0;i<G;i++)for(int j=i+1;j<G;j++){double w=M[i][j]+M[j][i];if(w)P[np++]=(Pin){i,j,0,0,w};}
  Rect box={14,14,DW-28,DH-28};anneal(G,ga,box,P,np,gr,3000000,9000,1.25);
  double wl=0;for(int i=0;i<np;i++)wl+=P[i].w*(fabs(gr[P[i].a].x+gr[P[i].a].w/2-gr[P[i].b].x-gr[P[i].b].w/2)+fabs(gr[P[i].a].y+gr[P[i].a].h/2-gr[P[i].b].y-gr[P[i].b].h/2));fprintf(stderr,"块间线长 %.0f\n",wl);
  for(int i=0;i<N;i++)cr[i]=(Rect){gr[cg[i]].x,gr[cg[i]].y,gr[cg[i]].w,gr[cg[i]].h};
  for(int round=0;round<3;round++){double t=0;for(int g=0;g<G;g++){int id[MX],n=0,ix[NC];for(int i=0;i<N;i++)if(cg[i]==g){ix[i]=n;id[n++]=i;}double ar[MX];for(int i=0;i<n;i++)ar[i]=ca[id[i]];int np=0;
      for(int e=0;e<E;e++){int a=ea[e],b=eb[e];if(cg[a]==g&&cg[b]==g)P[np++]=(Pin){ix[a],ix[b],0,0,1};else if(cg[a]==g)P[np++]=(Pin){ix[a],-1,cr[b].x+cr[b].w/2,cr[b].y+cr[b].h/2,1};else if(cg[b]==g)P[np++]=(Pin){ix[b],-1,cr[a].x+cr[a].w/2,cr[a].y+cr[a].h/2,1};}
      double gp=5;Rect bx={gr[g].x+gp,gr[g].y+gp,gr[g].w-2*gp,gr[g].h-2*gp},o[MX];anneal(n,ar,bx,P,np,o,round==2?900000:250000,260,1.45);for(int i=0;i<n;i++)cr[id[i]]=o[i];}
    for(int e=0;e<E;e++)t+=fabs(cr[ea[e]].x+cr[ea[e]].w/2-cr[eb[e]].x-cr[eb[e]].w/2)+fabs(cr[ea[e]].y+cr[ea[e]].h/2-cr[eb[e]].y-cr[eb[e]].h/2);fprintf(stderr,"第%d轮 总线长 %.0f\n",round,t);}
  f=fopen("out/place.txt","w");for(int g=0;g<G;g++)fprintf(f,"%.2f %.2f %.2f %.2f\n",gr[g].x,gr[g].y,gr[g].w,gr[g].h);for(int i=0;i<N;i++)fprintf(f,"%.2f %.2f %.2f %.2f\n",cr[i].x,cr[i].y,cr[i].w,cr[i].h);fclose(f);
  // 布线：每个源一张网。引脚落在单元里靠近中心处，各自错开
  int px[NC],py[NC];static int seen[H][W];for(int i=0;i<N;i++){int x=cr[i].x+cr[i].w/2,y=cr[i].y+cr[i].h/2;while(seen[y][x])x++;seen[y][x]=1;px[i]=x;py[i]=y;}
  static int *path[NE];static int plen[NE];int ord[NC];int fan[NC]={0};for(int e=0;e<E;e++)fan[ea[e]]++;int nn=0;for(int i=0;i<N;i++)if(fan[i])ord[nn++]=i;
  // 网内按距离近的先连
  static int netc[NC];static int*nets[NC];int over=1;
  for(int pass=0;pass<14&&over;pass++){float pres=pass==0?.3f:.6f*powf(1.7f,pass);long exp_=0;
    for(int q=0;q<nn;q++){int s=ord[q];// 拆旧线
      for(int i=0;i<netc[s];i++){int v=nets[s][i];occ[v/(H*W)][v%(H*W)/W][v%W]--;}
      int cap=netc[s]=0;(void)cap;if(!nets[s])nets[s]=malloc(sizeof(int)*60000);
      int es[NC],k=0;for(int e=0;e<E;e++)if(ea[e]==s)es[k++]=e;for(int i=0;i<k;i++)for(int j=i+1;j<k;j++){int a=eb[es[i]],b=eb[es[j]];if(abs(px[a]-px[s])+abs(py[a]-py[s])>abs(px[b]-px[s])+abs(py[b]-py[s])){int z=es[i];es[i]=es[j];es[j]=z;}}
      nets[s][netc[s]++]=ID(0,py[s],px[s]);intree[ID(0,py[s],px[s])]=1;
      for(int i=0;i<k;i++){int d=eb[es[i]],tx=px[d],ty=py[d];st++;hn=0;for(int j=0;j<netc[s];j++){int v=nets[s][j];dist_[v]=0;from_[v]=-1;stamp[v]=st;push(abs(v%W-tx)+abs(v%(H*W)/W-ty),v);}
        int goal=-1;while(hn){Hp t=pop();int v=t.v,z=v/(H*W),y=v%(H*W)/W,x=v%W;float hh=abs(x-tx)+abs(y-ty);if(t.f>dist_[v]+hh+1e-3)continue;exp_++;if(x==tx&&y==ty){goal=v;break;}
          for(int m=0;m<5;m++){int zz=z,yy=y,xx=x;float c=1;if(m==0)xx++;else if(m==1)xx--;else if(m==2)yy++;else if(m==3)yy--;else{zz=1-z;c=4;}
            if(m<4&&((z==0&&m>=2)||(z==1&&m<2)))c=6;if(xx<3||yy<3||xx>=W-3||yy>=H-3)continue;int u=ID(zz,yy,xx);if(intree[u])continue;
            int oc=occ[zz][yy][xx];c*=(1+hist[zz][yy][xx])*(oc?1+pres*oc:1);if(seen[yy][xx]&&!(xx==tx&&yy==ty))c+=3;
            // 贴着别的线走要便宜一点点，线会成束
            float nd=dist_[v]+c;if(stamp[u]!=st||nd<dist_[u]-1e-4){stamp[u]=st;dist_[u]=nd;from_[u]=v;push(nd+abs(xx-tx)+abs(yy-ty),u);}}}
        if(goal<0){fprintf(stderr,"走不通 %d\n",es[i]);continue;}
        int e=es[i];int cnt=0;for(int v=goal;v>=0;v=from_[v])cnt++;free(path[e]);path[e]=malloc(sizeof(int)*cnt);plen[e]=cnt;int j=cnt;for(int v=goal;v>=0;v=from_[v]){path[e][--j]=v;if(!intree[v]){intree[v]=1;nets[s][netc[s]++]=v;}}}
      for(int i=0;i<netc[s];i++){int v=nets[s][i];intree[v]=0;occ[v/(H*W)][v%(H*W)/W][v%W]++;}}
    over=0;for(int z=0;z<2;z++)for(int y=0;y<H;y++)for(int x=0;x<W;x++)if(occ[z][y][x]>1&&!seen[y][x]){over++;hist[z][y][x]+=.5f*(occ[z][y][x]-1);}
    long len=0;for(int i=0;i<N;i++)len+=netc[i];fprintf(stderr,"第%d遍 重叠 %d 线长 %ld 扩展 %ld\n",pass,over,len,exp_);}
  f=fopen("out/route.txt","w");for(int e=0;e<E;e++){// 只记拐点
    fprintf(f,"%d %d",ea[e],eb[e]);int n=plen[e];int*p=path[e];for(int i=0;i<n;i++){if(i&&i<n-1&&p[i]-p[i-1]==p[i+1]-p[i])continue;fprintf(f," %d,%d,%d",p[i]%W,p[i]%(H*W)/W,p[i]/(H*W));}fprintf(f,"\n");}fclose(f);
  f=fopen("out/pins.txt","w");for(int i=0;i<N;i++)fprintf(f,"%d %d\n",px[i],py[i]);fclose(f);}
