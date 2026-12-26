#!/usr/bin/env python3
"""读图页的数：从底本、语言、软件包、写诗模型的统计里算。先跑过 cities.py net.py yuyan.py diji.py 和 shi/eval.py。"""
import json,collections,re,statistics,functools,os,subprocess
os.chdir(os.path.dirname(os.path.abspath(__file__))+'/..')
D=json.load(open('tools/out/cities2.json'));C=D['C'];K={c['k']:c for c in C};kid=collections.defaultdict(list)
for c in C:
    for d in c['dep']: kid[d].append(c)
o={}
@functools.lru_cache(None)
def path(k):
    b=(k,)
    for d in K[k]['dep']:
        p=path(d)
        if len(p)+1>len(b): b=(k,)+p
    return b
l=max((path(c['k']) for c in C),key=len);o['chain']=[[K[k]['n'],K[k]['y'],k] for k in l[::-1]]
o['down']=[[c['n'],c['down'],c['k']] for c in sorted(C,key=lambda c:-c['down'])[:10]]
o['src']=[]
for a,b,t in[(1800,1935,'1800–1935'),(1936,1955,'1936–1955'),(1956,1969,'1956–1969'),(1970,1984,'1970–1984'),(1985,1999,'1985–1999'),(2000,2014,'2000–2014'),(2015,2026,'2015–2026')]:
    s=[c for c in C if a<=c['y']<=b];f=collections.Counter(c['src'] for c in s);o['src'].append([t,len(s)]+[f[x]/len(s) for x in '学企军']+[(f['个']+f['众']+f['标'])/len(s)])
w=[(int(x)-c['y'],c['n'],int(x)) for c in C for x in set(re.findall(r'\^(\d+)',c['who'])) if int(x)>c['y']]
o['wait']=[[t,len(s:=[g for g,_,y in w if a<=y<=b]),statistics.median(s)] for a,b,t in((1966,1979,'1966–1979'),(1980,1989,'1980–1989'),(1990,1999,'1990–1999'),(2000,2009,'2000–2009'),(2010,2019,'2010–2019'),(2020,2025,'2020–2025'))]
g=sorted([(min(k['y'] for k in kid[c['k']])-c['y'],c['n'],c['y'],min(kid[c['k']],key=lambda k:k['y'])['n'],min(k['y'] for k in kid[c['k']])) for c in C if kid[c['k']] and c['y']>=1700],reverse=True)
o['sleep']=[x for x in g if x[1] in('二进制算术','七桥问题','最小二乘','马尔可夫链','低密度校验码','触发器','稳定匹配','对信任的反思','脉动阵列','矩阵乘法')]
y=json.load(open('tools/out/yuyan-stat.json'));o['lang']=[y['n'],y['alive'],{k:v for k,v in y['dec'].items()}];T=y['T'];o['grow']=sorted([[k,round(v[-1]/v[0],1),v[-1]] for k,v in T.items() if v and v[0]>4000 and v[-1]>100000 and k in('JavaScript','Python','TypeScript','Java','C++','C','C#','PHP','Kotlin','Swift','Ruby','Go','Rust','Dart','Lua','PLpgSQL','Nix','PowerShell','Perl','R','Assembly','Objective-C')],key=lambda x:-x[1])
d=json.load(open('tools/out/diji-stat.json'));o['pk']=[d['trusty']['n'],d['resolute']['n'],d['trusty']['gini'],d['resolute']['gini'],d['resolute']['leaf']];o['need']={k:[d['trusty']['need'][k],d['resolute']['need'][k]] for k in d['trusty']['need'] if k in d['resolute']['need']}
r=subprocess.run(['node','tools/chengfa.js'],capture_output=True,text=True).stdout;o['mul']=[float(x) for x in re.findall(r'多花 ([\d.]+) 步 ([\d.]+)',r)[0]]
open('assets/d-dutu.js','w').write('window.DU='+json.dumps(o,ensure_ascii=False,separators=(',',':'))+';');print(o['mul'],o['grow'][:5],len(o['chain']))
