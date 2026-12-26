#!/usr/bin/env python3
"""底本 + 布图 + 布线 → assets/d-map.js"""
import json,os,re
os.chdir(os.path.dirname(os.path.abspath(__file__)));D=json.load(open('out/cities2.json'));G,C=D['G'],D['C'];I={c['k']:c['i'] for c in C}
L=[list(map(float,l.split())) for l in open('out/place.txt')];gr=L[:len(G)];cr=L[len(G):]
pins=[list(map(int,l.split())) for l in open('out/pins.txt')]
E=[]
for l in open('out/route.txt'):
    p=l.split();E.append([int(p[0]),int(p[1])]+[list(map(int,q.split(','))) for q in p[2:]])
# 折线压成：起点 x,y，然后一串带符号位移，横竖交替；层由方向决定
def enc(e):
    P=[(x,y) for x,y,z in e[2:]];Q=[P[0]]
    for p in P[1:]:
        if p!=Q[-1]: Q.append(p)
    R=[Q[0]]
    for i in range(1,len(Q)-1):
        a,b,c=R[-1],Q[i],Q[i+1]
        if (a[0]==b[0]==c[0]) or (a[1]==b[1]==c[1]): continue
        R.append(b)
    if len(Q)>1:R.append(Q[-1])
    o=[e[0],e[1],R[0][0],R[0][1]]
    for a,b in zip(R,R[1:]): o.append((b[0]-a[0])*2 if a[1]==b[1] else (b[1]-a[1])*2+1)
    return o
r1=lambda v:round(v*10)/10
out=dict(W=1200,H=780,G=[[g['n'],g['en'],g['say'],g['tex']]+[r1(v) for v in gr[i]] for i,g in enumerate(G)],
 C=[[c['k'],c['n'],c['y'],c['who'],c['pl'],c['src'],c['g'],c['say'],c['s'],c['down'],c['pend']]+[r1(v) for v in cr[c['i']]]+pins[c['i']] for c in C],
 E=[enc(e) for e in E])
os.makedirs('../assets',exist_ok=True)
open('../assets/d-map.js','w').write('window.MAP='+json.dumps(out,ensure_ascii=False,separators=(',',':'))+';')
print(os.path.getsize('../assets/d-map.js'),'字节', '最窄单元',min(min(r[2],r[3]) for r in cr))
