#!/usr/bin/env python3
"""底本 data/cities/*.txt → 检查 → tools/out/cities.json、data/cities.csv。"""
import glob,json,csv,sys,os,collections
os.chdir(os.path.dirname(os.path.abspath(__file__))+'/..')
G=[];C=[];bad=0
for f in sorted(glob.glob('data/cities/[0-9]*.txt')):
    if '00-' in f: continue
    L=[l.rstrip('\n') for l in open(f) if l.strip()]
    n,en,say,tex=L[0].split('|');G.append(dict(n=n,en=en,say=say,tex=tex))
    for l in L[1:]:
        p=l.split('|')
        if len(p)!=8: print('格数不对',f,l[:40]);bad+=1;continue
        k,name,y,who,pl,src,dep,say=p
        t=1 if '^' in who else 0
        C.append(dict(k=k,n=name,y=int(y.rstrip('?')),pend=int(y.endswith('?')),who=who,pl=pl,src=src,dep=[d for d in dep.split(',') if d],say=say,g=len(G)-1))
K={c['k']:c for c in C}
if len(K)!=len(C): print('重复',[k for k,v in collections.Counter(c['k'] for c in C).items() if v>1])
for c in C:
    if c['pl'] not in '美英法德苏俄中台日加以荷瑞典挪芬丹意奥匈波捷比土澳韩印希阿国': print('地?',c['k'],c['pl'])
    if c['src'] not in '学企军个众标': print('路?',c['k'],c['src'])
    for d in c['dep']:
        if d not in K: print('没有',c['k'],'→',d);bad+=1
        elif K[d]['y']>c['y']: print('倒挂',c['k'],c['y'],'→',d,K[d]['y']);bad+=1
C.sort(key=lambda c:(c['y'],c['g']))
for i,c in enumerate(C): c['i']=i
print(len(G),'国',len(C),'城',sum(len(c['dep']) for c in C),'线',{g['n']:sum(1 for c in C if c['g']==i) for i,g in enumerate(G)})
kids=collections.defaultdict(list)
for c in C:
    for d in c['dep']: kids[d].append(c['k'])
print('孤城',[c['k'] for c in C if not c['dep'] and not kids[c['k']]])
os.makedirs('tools/out',exist_ok=True);json.dump(dict(G=G,C=C),open('tools/out/cities.json','w'),ensure_ascii=False)
with open('data/cities.csv','w',encoding='utf-8-sig',newline='') as f:
    w=csv.writer(f);w.writerow('编号 名字 年份 谁 图灵奖 地 来路 国 靠着谁 说明'.split())
    for c in C: w.writerow([f"{c['i']:03X}",c['n'],c['y'],c['who'].split('^')[0] if c['who'].count('^')==1 and c['who'][-5]=='^' else ''.join(x if not x.startswith('^') else '' for x in [__import__('re').sub(r'\^\d+','',c['who'])]),' '.join(__import__('re').findall(r'\^(\d+)',c['who'])),c['pl'],c['src'],G[c['g']]['n'],' '.join(K[d]['n'] for d in c['dep'] if d in K),c['say']])
sys.exit(bad>0)
