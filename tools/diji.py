#!/usr/bin/env python3
"""地基页的数据。输入：Ubuntu 软件源的 Packages.gz（main 与 universe，amd64），resolute 是 26.04，trusty 是 14.04。
用法：python3 tools/diji.py 原始数据目录 → assets/d-diji.js"""
import sys,gzip,re,os,json,collections,base64
import numpy as np
raw=sys.argv[1];os.chdir(os.path.dirname(os.path.abspath(__file__))+'/..')
def load(rel):
    P={};prov=collections.defaultdict(list)
    for comp in('main','universe'):
        for para in gzip.open(f'{raw}/{rel}-{comp}.gz','rt',encoding='utf-8',errors='replace').read().split('\n\n'):
            d={}
            for l in para.split('\n'):
                m=re.match(r'^([A-Z][\w-]*): ?(.*)$',l)
                if m: d[m[1]]=m[2]
            if 'Package' not in d or d['Package'] in P: continue
            d['comp']=comp;P[d['Package']]=d
            for q in d.get('Provides','').split(','):
                q=q.strip().split(' ')[0]
                if q: prov[q].append(d['Package'])
    names=sorted(P);I={n:i for i,n in enumerate(names)};D=[]
    for n in names:
        s=set()
        for f in('Pre-Depends','Depends'):
            for g in P[n].get(f,'').split(','):
                for a in g.split('|'):
                    a=a.strip().split(' ')[0].split(':')[0]
                    if not a: continue
                    if a in I: s.add(I[a]);break
                    if a in prov: s.add(I[sorted(prov[a])[0]]);break
        s.discard(I[n]);D.append(sorted(s))
    return P,names,I,D
def scc(D):
    n=len(D);idx=[-1]*n;low=[0]*n;on=[0]*n;st=[];comp=[-1]*n;c=0;t=0
    for r in range(n):
        if idx[r]>=0: continue
        work=[(r,0)]
        while work:
            v,i=work.pop()
            if i==0: idx[v]=low[v]=t;t+=1;st.append(v);on[v]=1
            go=False
            for j in range(i,len(D[v])):
                u=D[v][j]
                if idx[u]<0: work.append((v,j+1));work.append((u,0));go=True;break
                if on[u]: low[v]=min(low[v],idx[u])
            if go: continue
            if low[v]==idx[v]:
                while True:
                    u=st.pop();on[u]=0;comp[u]=c
                    if u==v: break
                c+=1
            if work: w=work[-1][0];low[w]=min(low[w],low[v])
    return comp,c   # 组件编号本身就是逆拓扑序：依赖的编号更小
def closure(D):
    comp,c=scc(D);sz=np.bincount(comp,minlength=c);E=[set() for _ in range(c)];R=[set() for _ in range(c)]
    for v,ds in enumerate(D):
        for u in ds:
            if comp[u]!=comp[v]: E[comp[v]].add(comp[u]);R[comp[u]].add(comp[v])
    fall=np.zeros(c,np.int64);need=np.zeros(c,np.int64);n=len(D);mem=collections.defaultdict(list)
    for v,k in enumerate(comp): mem[k].append(v)
    B=4096;E=[np.fromiter(e,int) for e in E];R=[np.fromiter(e,int) for e in R]
    for o in range(0,n,B):
        M=np.zeros((c,B//64),np.uint64)
        for v in range(o,min(n,o+B)): M[comp[v],(v-o)//64]|=np.uint64(1)<<np.uint64((v-o)%64)
        A=M.copy()
        for k in range(c):          # 往下：我需要谁
            if len(E[k]): A[k]|=np.bitwise_or.reduce(A[E[k]],0)
        need+=np.bitwise_count(A).sum(1).astype(int)
        A=M.copy()
        for k in range(c-1,-1,-1):  # 往上：谁需要我
            if len(R[k]): A[k]|=np.bitwise_or.reduce(A[R[k]],0)
        fall+=np.bitwise_count(A).sum(1).astype(int)
    lev=np.zeros(c,int)
    for k in range(c):
        if len(E[k]): lev[k]=lev[E[k]].max()+1
    comp=np.array(comp);return fall[comp]-1,need[comp]-1,lev[comp]
if __name__=='__main__':
    st={}
    for rel in('trusty','resolute'):
        P,names,I,D=load(rel);fall,need,lev=closure(D);n=len(names)
        print(rel,n,'包',sum(map(len,D)),'条依赖','最深',lev.max(),'平均要带',round(need.mean(),1),'中位',np.median(need),'没人靠',(fall==0).sum())
        top=np.argsort(-fall)[:40];print([(names[i],int(fall[i]),P[names[i]].get('Installed-Size')) for i in top])
        st[rel]=dict(n=n,e=sum(map(len,D)),depth=int(lev.max()),mean=float(need.mean()),med=float(np.median(need)),leaf=int((fall==0).sum()),top=[(names[i],int(fall[i]),int(P[names[i]].get('Installed-Size',0))) for i in np.argsort(-fall)[:300]],need={a:int(need[I[a]]) for a in ['vim','firefox','gimp','gnome-calculator','libreoffice','python3','git','bash','coreutils','vlc','ubuntu-desktop','nginx','docker.io','sl','cowsay','octave','blender','emacs','kcalc','wget','curl','nodejs','npm'] if a in I},gini=[int((fall>=t).sum()) for t in(1,10,100,1000,10000)])
        print(st[rel]['need'],st[rel]['gini'])
    json.dump(st,open('tools/out/diji-stat.json','w'),ensure_ascii=False)
    # 导出 26.04
    def cat(n,d):
        s=d.get('Section','').split('/')[-1]
        if n.startswith('python3-') or s=='python': return 1
        if s=='perl' or n.endswith('-perl'): return 2
        if s=='gnu-r' or n.startswith('r-'): return 3
        if s in('haskell','rust','golang','javascript','ruby','ocaml','lisp','php','java') or n.startswith(('golang-','librust-','node-','ruby-','libghc-')): return 4
        if s in('libs','libdevel','oldlibs'): return 0
        return 5
    order=sorted(range(n),key=lambda i:(-int(fall[i]),names[i]));pos=[0]*n
    for k,i in enumerate(order): pos[i]=k
    buf=bytearray()
    def vi(x):
        while x>127: buf.append(x&127|128);x>>=7
        buf.append(x)
    for i in order:
        ds=sorted(pos[u] for u in D[i]);vi(len(ds));p=0
        for u in ds: vi(u-p);p=u
    o=dict(N='\n'.join(names[i] for i in order),D=base64.b64encode(bytes(buf)).decode(),K=''.join(str(cat(names[i],P[names[i]])) for i in order),Z=[int(P[names[i]].get('Installed-Size',0)) for i in order[:4000]])
    zh={l.split('\t')[0]:l.split('\t')[1].strip() for l in open('data/ruanjianbao.txt',encoding='utf-8') if '\t' in l} if os.path.exists('data/ruanjianbao.txt') else {}
    o['S']=[zh.get(names[i]) or P[names[i]].get('Description','')[:70] for i in order[:3000]]
    miss=[k for k in zh if k not in I];print('译名对不上',miss)
    open('assets/d-diji.js','w').write('window.DJ='+json.dumps(o,ensure_ascii=False,separators=(',',':'))+';');print(os.path.getsize('assets/d-diji.js'))
    print([(names[i],int(fall[i]),P[names[i]].get('Description','')[:46]) for i in order[40:120]])
