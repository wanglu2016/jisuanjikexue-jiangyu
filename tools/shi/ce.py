import pickle,sys,numpy as np,json,subprocess
L=5
def dump(ck):
    p=pickle.load(open(f'ck/{ck}.pkl','rb'))
    a=[p['e'],p['p']]+[p[f'{n}{i}'] for i in range(L) for n in 'aqobud']+[p['g']];np.concatenate([x.ravel() for x in a]).astype(np.float32).tofile(f'/tmp/w{ck}.bin')
V=json.load(open('vocab.json'));voc=V['vocab']
if __name__=='__main__':
    ck=sys.argv[1];dump(ck);id={c:i for i,c in enumerate(voc)}
    o=subprocess.run(['../out/shi',f'/tmp/w{ck}.bin','2','0.85','7'],capture_output=True,text=True).stdout
    for l in o.strip().split('\n'): print(''.join(voc[int(x)] for x in l.split()))
