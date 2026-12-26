#!/usr/bin/env python3
"""权重压成 int8（每行一个比例），连同词表、平水韵、检查点成绩、字的分布图，写成网页用的脚本。用法：python pack.py 步数"""
import pickle,sys,json,base64,numpy as np
from sklearn.manifold import TSNE
ck=sys.argv[1];OUT='../../assets/';p=pickle.load(open(f'ck/{ck}.pkl','rb'));L=5
a=[p['e'],p['p']]+[p[f'{n}{i}'] for i in range(L) for n in 'aqobud']+[p['g']];qs=[];ss=[]
for x in a:
    x=x.reshape(-1,x.shape[-1]) if x.ndim>1 else x[None]
    s=np.abs(x).max(1,keepdims=True)/127+1e-12;qs.append(np.round(x/s).astype(np.int8).ravel());ss.append(s.ravel().astype(np.float32))
q=np.concatenate(qs);s=np.concatenate(ss);print('int8',q.size,'比例',s.size)
open(OUT+'d-shi.js','w').write('window.SHIW={q:"'+base64.b64encode(q.tobytes()).decode()+'",s:"'+base64.b64encode(s.tobytes()).decode()+'"};')
from eval import V as Y,voc
# 平水韵：韵目编号
G={};yun=[]
for c in voc[8:]:
    t=[]
    for k in Y.get(c,[]):
        if k not in G: G[k]=len(G)
        t.append(G[k])
    yun.append(t)
e=p['e'][8:]/np.linalg.norm(p['e'][8:],axis=1,keepdims=True);n=900
xy=TSNE(2,perplexity=18,metric='cosine',init='pca',random_state=3,max_iter=1200).fit_transform(e[:n]);xy=(xy-xy.min(0))/(xy.max(0)-xy.min(0))*[1160,570]
for it in range(700):  # 推开叠在一起的字
    d=xy[:,None]-xy[None];r=np.sqrt((d**2).sum(-1))+1e-6;np.fill_diagonal(r,1e9);m=np.clip(21-r,0,None);xy=xy+(d/r[...,None]*m[...,None]).sum(1)*.32;xy=np.clip(xy,0,[1160,570])
xy=xy/[1160,570]
E=json.load(open('eval.json'))
for c in E['ck']:
    for k in('fm','ry','op','cp','loss'): c[k]=round(c[k],4)
json.dump
ab=json.load(open('abl.json')) if __import__('os').path.exists('abl.json') else None
open(OUT+'d-shi-ck.js','w').write('window.SHI='+json.dumps(dict(v=''.join(voc[8:]),yn=list(G),y=yun,xy=[[round(float(a),3),round(float(b),3)] for a,b in xy],ev=E,ab=ab,ck=int(ck)),ensure_ascii=False,separators=(',',':'))+';')
import os;print(os.path.getsize(OUT+'d-shi.js'),os.path.getsize(OUT+'d-shi-ck.js'))
for c in '月愁酒三红寺':
    i=voc.index(c)-8;print(c,''.join(voc[8+j] for j in np.argsort(-(e@e[i]))[1:13]))
