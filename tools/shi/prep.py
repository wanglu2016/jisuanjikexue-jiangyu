import json,glob,re,collections,random,numpy as np
from opencc import OpenCC
cc=OpenCC('t2s');random.seed(1)
P=[];seen=set();stat=collections.Counter()
for era in ('tang','song'):
    for f in sorted(glob.glob(f'../raw/shici/cp/全唐诗/poet.{era}.*.json')):
        for p in json.load(open(f)):
            t=''.join(p['paragraphs']); t=re.sub(r'（.*?）|\(.*?\)|〖.*?〗|\{.*?\}|\[.*?\]','',t)
            L=[x for x in re.split(r'[，。？！；、]',t) if x]
            if len(L) not in(4,8): continue
            n=len(L[0])
            if n not in(5,7) or any(len(x)!=n for x in L): continue
            s=''.join(L)
            if not all('\u4e00'<=c<='\u9fff' for c in s): stat['bad']+=1;continue
            if s in seen: continue
            seen.add(s);P.append((era,n,len(L),s,p['author'],p['title']));stat[(era,n,len(L))]+=1
print(stat,len(P))
yun=json.load(open('yun.json'))
# 繁→简；简体字的韵 = 语料里对应过它的繁体字的韵之并
allt=''.join(p[3] for p in P);alls=cc.convert(allt);assert len(alls)==len(allt)
ys=collections.defaultdict(lambda:collections.Counter())
for a,b in collections.Counter(zip(allt,alls)).items(): ys[a[1]][a[0]]+=b
i=0;Q=[]
for e,n,l,s,a,t in P: Q.append((e,n,l,alls[i:i+len(s)],a,t));i+=len(s)
cnt=collections.Counter(alls);print('字种',len(cnt),'总字',len(alls))
V=4096-8
vocab=[c for c,_ in cnt.most_common(V)];vs=set(vocab)
Q=[q for q in Q if all(c in vs for c in q[3])];print('留下',len(Q))
ry={}
for c in vocab:
    s=set()
    for t,k in ys[c].items():
        if k>=0.03*sum(ys[c].values()): s|=set(yun.get(t,[]))
    ry[c]=sorted(s)
print('无韵',sum(1 for c in vocab if not ry[c]),[c for c in vocab if not ry[c]][:20])
sp=['<五绝>','<七绝>','<五律>','<七律>','，','。','<完>','<空>']
json.dump(dict(vocab=sp+vocab,yun=ry),open('vocab.json','w'),ensure_ascii=False)
id={c:i+8 for i,c in enumerate(vocab)}
random.shuffle(Q);B={}
val=Q[:3000];tr=Q[3000:]
for nm,D in(('tr',tr),('va',val)):
    for k,(n,l) in enumerate([(5,4),(7,4),(5,8),(7,8)]):
        R=[]
        for q in D:
            if q[1]==n and q[2]==l:
                r=[k]
                for j in range(l): r+=[id[c] for c in q[3][j*n:j*n+n]]+[4 if j%2==0 else 5]
                R.append(r+[6])
        B[f'{nm}{k}']=np.array(R,np.int16);print(nm,k,B[f'{nm}{k}'].shape)
np.savez('data.npz',**B)
with open('lines.txt','w') as f:
    for q in Q: f.write(f'{q[4]}\t{q[5]}\t{q[3]}\n')
