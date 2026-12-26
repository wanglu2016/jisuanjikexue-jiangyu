#!/usr/bin/env python3
"""底本 → 单元大小与网表 out/net.txt。大小：直接接在它上面的记 1，隔一层 1/2，再隔一层 1/4。"""
import json,os,collections
os.chdir(os.path.dirname(os.path.abspath(__file__)));D=json.load(open('out/cities.json'));C=D['C'];I={c['k']:c['i'] for c in C}
kid=collections.defaultdict(set)
for c in C:
    for d in c['dep']: kid[I[d]].add(c['i'])
def score(i):
    seen={i};lv=[i];s=0
    for w in (1,.5,.25):
        nx={k for v in lv for k in kid[v]}-seen;seen|=nx;s+=w*len(nx);lv=nx
    return s
def down(i):
    seen=set();st=[i]
    while st:
        for k in kid[st.pop()]:
            if k not in seen: seen.add(k);st.append(k)
    return len(seen)
for c in C: c['s']=score(c['i']);c['down']=down(c['i']);c['a']=round(1+.62*c['s']**.62,3)
E=[(I[d],c['i']) for c in C for d in c['dep']]
with open('out/net.txt','w') as f:
    f.write(f"{len(C)} {len(D['G'])} {len(E)}\n")
    for c in C: f.write(f"{c['g']} {c['a']}\n")
    for a,b in E: f.write(f'{a} {b}\n')
json.dump(D,open('out/cities2.json','w'),ensure_ascii=False)
print('最大',[(c['n'],c['s'],c['down']) for c in sorted(C,key=lambda c:-c['s'])[:12]],max(c['a'] for c in C))
