#!/usr/bin/env python3
"""语言页的数据。输入：pldb 仓库（breck7/pldb）、GitHub Innovation Graph 的 languages.csv、linguist 的 languages.yml。
用法：python3 tools/yuyan.py 原始数据目录 → assets/d-yuyan.js"""
import sys,re,os,json,glob,csv,collections
raw=sys.argv[1];os.chdir(os.path.dirname(os.path.abspath(__file__))+'/..')
P={}
for f in glob.glob(raw+'/pldb/concepts/*.scroll'):
    d={};k=None;ex=None;L=open(f,encoding='utf-8',errors='replace').read().split('\n')
    i=0
    while i<len(L):
        l=L[i]
        m=re.match(r'^(id|name|appeared|creators|tags|country|influencedBy|related|githubLanguage|description|supersetOf|lab|wikipedia)( (.*))?$',l)
        if m and m[1] not in d: d[m[1]]=(m[3] or '').strip()
        if re.match(r'^ ?example\s*$',l) and 'ex' not in d:
            b=[];pad=len(l)-len(l.lstrip())+1;i+=1
            while i<len(L) and (L[i].startswith(' '*pad) or not L[i].strip()): b.append(L[i][pad:]);i+=1
            t='\n'.join(b).strip('\n')
            if t and len(t)<700: d['ex']=t
            continue
        if re.match(r'^(leachim6|helloWorldCollection|wikipedia)\b',l): sect=1
        i+=1
    # Hello world 优先
    t='\n'.join(L);m=re.search(r'^helloWorldCollection[^\n]*\n((?: .*\n|\n)+)',t,re.M) or re.search(r'^leachim6[^\n]*\n(?: filepath[^\n]*\n)?(?: fileExtensions[^\n]*\n)?(?: example\n)((?:  .*\n|\n)+)',t,re.M)
    if m:
        b=[re.sub(r'^ {1,2}','',x) for x in m[1].rstrip('\n').split('\n')];b=[x for x in b];s='\n'.join(b).strip('\n')
        if s and len(s)<600: d['ex']=s;d['hw']=1
    P[d.get('id',os.path.basename(f)[:-7])]=d
print(len(P),'条目');lang={k:v for k,v in P.items() if 'pl' in v.get('tags','').split() and re.match(r'\d{4}',v.get('appeared',''))}
print('语言',len(lang),'有例子',sum('ex' in v for v in lang.values()),'有 hello world',sum('hw' in v for v in lang.values()))
yr=collections.Counter(int(v['appeared'][:4]) for v in lang.values());print(sorted(yr.items())[-20:],yr.most_common(8));print(collections.Counter(v.get('country','?').split(' and ')[0] for v in lang.values()).most_common(25))
IG=collections.defaultdict(lambda:collections.defaultdict(int));T=collections.defaultdict(lambda:collections.defaultdict(int))
Q=set()
for r in csv.DictReader(open(raw+'/ig-languages.csv')):
    if r['iso2_code']=='EU': continue
    q=(int(r['year']),int(r['quarter']));Q.add(q);T[r['language']][q]+=int(r['num_pushers']);IG[r['iso2_code']][(r['language'],q)]=int(r['num_pushers']);T[r['language']]['t']=r['language_type']
Q=sorted(Q);print(Q[0],Q[-1],len(IG),'经济体',len(T),'语言')
top=sorted([l for l in T if T[l]['t']=='programming'],key=lambda l:-T[l][Q[-1]])
print([(l,T[l][Q[0]],T[l][Q[-1]]) for l in top[:30]])
json.dump([Q,{l:[T[l]['t']]+[T[l][q] for q in Q] for l in T}],open('tools/out/ig.json','w'))
ZH={'United States':'美国','United Kingdom':'英国','England':'英国','Scotland':'英国','Germany':'德国','Canada':'加拿大','France':'法国','Australia':'澳大利亚','Japan':'日本','The Netherlands':'荷兰','Netherlands':'荷兰','Switzerland':'瑞士','Italy':'意大利','Sweden':'瑞典','Russia':'俄罗斯','New Zealand':'新西兰','Denmark':'丹麦','China':'中国','Brazil':'巴西','Israel':'以色列','Norway':'挪威','Poland':'波兰','Finland':'芬兰','Austria':'奥地利','Belgium':'比利时','Spain':'西班牙','India':'印度','Portugal':'葡萄牙','South Korea':'韩国','Korea':'韩国','Hungary':'匈牙利','Czech Republic':'捷克','Czechia':'捷克','Ireland':'爱尔兰','Ukraine':'乌克兰','Soviet Union':'苏联','USSR':'苏联','Singapore':'新加坡','Taiwan':'中国台湾','Hong Kong':'中国香港','Iceland':'冰岛','Estonia':'爱沙尼亚','Romania':'罗马尼亚','Greece':'希腊','Argentina':'阿根廷','South Africa':'南非','Slovenia':'斯洛文尼亚','Bulgaria':'保加利亚','Belarus':'白俄罗斯','Croatia':'克罗地亚','Serbia':'塞尔维亚','Turkey':'土耳其','Mexico':'墨西哥','Iran':'伊朗','Egypt':'埃及','Vietnam':'越南'}
name2id={}
O=[];EX={}
last=Q[-1]
for k,v in sorted(lang.items(),key=lambda x:(int(x[1]['appeared'][:4]),-len(x[1]))):
    y=int(v['appeared'][:4]);c=v.get('country','').split(' and ')[0].strip();gh=v.get('githubLanguage');n=T[gh][last] if gh in T else 0
    if y<1940 or y>2026: continue
    inf=[P[i]['name'] for i in v.get('influencedBy','').split() if i in P]
    O.append([v.get('name',k),y,ZH.get(c,'' if c in('','Unknown','Various') else c),v.get('creators','').replace(' and ','、')[:60],n,1 if gh else 0,inf[:8]])
    if 'ex' in v and (v.get('hw') or gh): EX[len(O)-1]=v['ex'][:420]
print('入图',len(O),'今天还有百人以上在推代码',sum(o[4]>0 for o in O),'linguist 认得',sum(o[5] for o in O),'例子',len(EX))
dec=collections.defaultdict(lambda:[0,0])
for o in O: dec[o[1]//10*10][0]+=1;dec[o[1]//10*10][1]+=o[4]>0
print('每十年：生了几种、今天还在',{k:v for k,v in dec.items()})
# 走势：前 24 种
tl=[l for l in top if l not in('Procfile','Mako','Hack','Batchfile','Makefile','Dockerfile','CMake','HCL','Shell')][:22]
trend={l:[T[l][q] for q in Q] for l in tl}
# 各地偏好
prog='JavaScript,Python,TypeScript,Java,C++,C,C#,PHP,Kotlin,Swift,Ruby,Go,Rust,Dart,Lua,R,PLpgSQL,TSQL,MATLAB,Scala,Haskell,Elixir,Nix,Zig,Perl,Assembly,Julia,Solidity,Vim Script,GDScript,Objective-C,Groovy,Emacs Lisp,Clojure,OCaml,Fortran,Shell,PowerShell'.split(',')
W_=sum(T[l][last] for l in prog);ISO=[]
CN={r['iso']:r['zh'] for r in csv.DictReader(open('tools/guojia.csv',encoding='utf-8'))} if os.path.exists('tools/guojia.csv') else {}
for c,d in IG.items():
    s=sum(d.get((l,last),0) for l in prog)
    if s<4000: continue
    lq=sorted([(round(d.get((l,last),0)/s/(T[l][last]/W_),2),l,d.get((l,last),0)) for l in prog if d.get((l,last),0)>=200 and d.get((l,last),0)/s>=.004],reverse=True)
    s0=sum(d.get((l,Q[0]),0) for l in prog)
    ISO.append([c,CN.get(c,c),s,s0,[[l,q,n] for q,l,n in lq]])
ISO.sort(key=lambda x:-x[2]);print(len(ISO),[(x[1],x[2],x[4][0][:2]) for x in ISO[:40]])
open('assets/d-yuyan.js','w').write('window.YY='+json.dumps(dict(Q=[f'{a}.{b}' for a,b in Q],L=O,EX=EX,T=trend,I=ISO,W={l:T[l][last] for l in prog}),ensure_ascii=False,separators=(',',':'))+';')
print(os.path.getsize('assets/d-yuyan.js'))
json.dump(dict(dec=dec,T={l:T[l] and [T[l][q] for q in Q] for l in T},n=len(O),alive=sum(o[4]>0 for o in O)),open('tools/out/yuyan-stat.json','w'))
