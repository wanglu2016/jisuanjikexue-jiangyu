import json,subprocess,os
from ce import dump
E=json.load(open('eval.json'));h=json.load(open('abl.json'))['h']
for c in E['ck']:
    if c['n']<20: c['eye']=None;continue
    dump(c['s']);r=subprocess.run(['../out/shi',f"/tmp/w{c['s']}.bin",'60','0.85','3'],capture_output=True,text=True,env={**os.environ,'ATT':'1'})
    c['eye']=float(r.stderr.split('\n')[h//6].split()[h%6]);print(c['s'],round(c['ry'],3),c['eye'])
json.dump(E,open('eval.json','w'),ensure_ascii=False)
