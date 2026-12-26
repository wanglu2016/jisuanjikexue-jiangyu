import json,subprocess,sys,re,glob,numpy as np
from ce import dump,voc
V=json.load(open('vocab.json'))['yun']
FIX={'间':['删平'],'窗':['江平'],'魂':['元平'],'剑':['盐去'],'荆':['庚平'],'胸':['冬平'],'匆':['东平'],'潇':['萧平'],'联':['先平'],'鞍':['寒平'],'样':['阳去'],'韩':['寒平'],'煮':['鱼上'],'烹':['庚平'],'鬓':['真去'],'着':['药入'],'裙':['文平'],'泼':['曷入'],'享':['阳上'],'罕':['寒上'],'耗':['豪去'],'囘':['灰平'],'婷':['青平'],'逈':['青上'],'拆':['陌入'],'碗':['寒上'],'柿':['支上'],'砖':['先平'],'嗅':['尤去'],'蒂':['齐去'],'稿':['豪上'],'那':['歌平'],'撑':['庚平'],'隣':['真平'],'髙':['豪平'],'锺':['冬平']}
for k,v in FIX.items():
    if not V.get(k): V[k]=v
tone=lambda c:(lambda s:s.pop() if len(s)==1 else None)({('平' if x[-1]=='平' else '仄') for x in V.get(c,[])})
def metric(P):
    # P: (种类, 编号串)
    fm=ry=ryn=op=opn=0;lines=[]
    for k,t in P:
        n=[5,7,5,7][k];l=[4,4,8,8][k];s=''.join(voc[i] if i>7 else {4:'，',5:'。',6:'$'}.get(i,'?') for i in t)
        want=''.join('x'*n+('，' if j%2==0 else '。') for j in range(l))+'$'
        ok=len(s)==len(want) and all((a==b) if b!='x' else a not in '，。$?' for a,b in zip(s,want));fm+=ok
        if not ok: continue
        ls=[s[j*(n+1):j*(n+1)+n] for j in range(l)];lines+=ls
        g=None
        for x in ls[1::2]:
            q=set(V.get(x[-1],[]));g=q if g is None else g&q
        ryn+=1;ry+=bool(g)
        for a,b in zip(ls[::2],ls[1::2]):
            for q in ([1,3] if n==5 else [1,3,5]):
                x,y=tone(a[q]),tone(b[q])
                if x and y: opn+=1;op+=x!=y
    return dict(fm=fm/len(P),ry=ry/max(1,ryn),op=op/max(1,opn),n=ryn),lines
Z=np.load('data.npz');corp=set()
for k in range(4):
    n=[5,7,5,7][k]
    for r in Z[f'tr{k}']:
        b=r[1:-1].reshape(-1,n+1)[:,:n]
        for x in b: corp.add(bytes(x.astype(np.int16)))
if __name__=='__main__':
    val=[(k,list(r[1:])) for k in range(4) for r in Z[f'va{k}']];m,_=metric(val);cnt=sum(bytes(np.array(r[1:-1]).reshape(-1,[6,8,6,8][k])[j,:[5,7,5,7][k]].astype(np.int16)) in corp for k in range(4) for r in Z[f'va{k}'] for j in range([4,4,8,8][k]));tot=sum(len(Z[f'va{k}'])*[4,4,8,8][k] for k in range(4));m['cp']=cnt/tot;print('古人',m)
    loss={int(a):float(b) for a,b in re.findall(r'^CK (\d+) ([\d.]+)',open('train.log').read(),re.M)};out={'gu':m,'ck':[]};inv={c:i for i,c in enumerate(voc)}
    N=sys.argv[1] if len(sys.argv)>1 else '300'
    for ck in sorted(loss):
        dump(ck);o=subprocess.run(['../out/shi',f'/tmp/w{ck}.bin',N,'0.85','11'],capture_output=True,text=True).stdout
        P=[(int(l.split()[0]),[int(x) for x in l.split()[1:]]) for l in o.strip().split('\n')];m,lines=metric(P);m['cp']=sum(bytes(np.array([inv[c] for c in x],np.int16)) in corp for x in lines)/max(1,len(lines));m['s']=ck;m['loss']=loss[ck]
        ex=[]
        for k in range(4):
            a=[t for q,t in P if q==k][:6];ex.append([''.join(voc[i] if i>7 else {4:'，',5:'。',6:''}.get(i,'□') for i in t) for t in a])
        m['ex']=ex;out['ck'].append(m);print(ck,{a:(round(b,3) if isinstance(b,float) else b) for a,b in m.items() if a!='ex'},ex[1][0][:40],flush=True)
    json.dump(out,open('eval.json','w'),ensure_ascii=False)
