"""逐个蒙住三十个注意力头，看断句、平仄、押韵各掉多少。先用 ATT=1 跑 shi，把每个头盯着上一个韵脚的程度写进 att.txt。"""
import subprocess,os,sys
from eval import metric
ck=sys.argv[1]
def run(off,n='120'):
    o=subprocess.run(['../out/shi',f'/tmp/w{ck}.bin',n,'0.85','5'],capture_output=True,text=True,env={**os.environ,**({'OFF':off} if off else {})}).stdout
    m,_=metric([(int(l.split()[0]),[int(x) for x in l.split()[1:]]) for l in o.strip().split('\n')]);return m
import json
import numpy as np
A=[list(map(float,l.split())) for l in open('att.txt')];h=int(np.argmax(A));print('头',h//6+1,h%6+1,A[h//6][h%6])
al=run('','400');of=run(str(h),'400');rs=[]
for i in range(30):
    if i!=h: rs.append((i,run(str(i),'100')))
print('全',al);print('蒙',of);print(sorted([(round(m['ry'],2),round(m['fm'],2),round(m['op'],2),f'{i//6+1}-{i%6+1}') for i,m in rs])[:6])
oth={k:float(np.mean([m[k] for _,m in rs])) for k in('fm','ry','op')}
json.dump(dict(h=h,look=A[h//6][h%6],all=al,off=of,oth=oth,each=[[i,round(m['fm'],3),round(m['op'],3),round(m['ry'],3)] for i,m in rs]),open('abl.json','w'));print(oth)
