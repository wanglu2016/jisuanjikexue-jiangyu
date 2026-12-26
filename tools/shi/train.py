import jax,jax.numpy as jnp,numpy as np,time,json,sys,pickle,math
D,L,H,V,T=192,5,6,4096,66
Bt=8192
Z=np.load('data.npz');TR=[Z[f'tr{k}'].astype(np.int32) for k in range(4)];VA=[Z[f'va{k}'].astype(np.int32) for k in range(4)]
tok=np.array([r.size for r in TR]);STEPS=int(sys.argv[1]);ep=STEPS*Bt/tok.sum();print('tok',tok.sum(),'epochs',ep,flush=True)
k=jax.random.PRNGKey(0)
def init(k):
    ks=iter(jax.random.split(k,64));n=lambda s,sh:jax.random.normal(next(ks),sh)*s
    p={'e':n(.02,(V,D)),'p':n(.02,(T,D)),'g':jnp.ones(D)}
    for i in range(L):
        p[f'q{i}']=n(D**-.5,(D,3*D));p[f'o{i}']=n(.02/math.sqrt(2*L),(D,D))
        p[f'u{i}']=n(D**-.5,(D,4*D));p[f'd{i}']=n(.02/math.sqrt(2*L),(4*D,D))
        p[f'a{i}']=jnp.ones(D);p[f'b{i}']=jnp.ones(D)
    return p
rms=lambda x,g:x*g*jax.lax.rsqrt(jnp.mean(x*x,-1,keepdims=True)+1e-6)
def fwd(p,x):
    B,N=x.shape;h=p['e'][x]*8+p['p'][:N]*8;m=jnp.tril(jnp.ones((N,N),bool))
    for i in range(L):
        q,kk,v=jnp.split((rms(h,p[f'a{i}'])@p[f'q{i}']).reshape(B,N,H,3*D//H).transpose(0,2,1,3),3,-1)
        w=jax.nn.softmax(jnp.where(m,q@kk.transpose(0,1,3,2)/math.sqrt(D//H),-1e9),-1)
        h=h+(w@v).transpose(0,2,1,3).reshape(B,N,D)@p[f'o{i}']
        u=jax.nn.relu(rms(h,p[f'b{i}'])@p[f'u{i}']);h=h+(u*u)@p[f'd{i}']
    return rms(h,p['g'])@p['e'].T
def loss(p,x):
    l=jax.nn.log_softmax(fwd(p,x[:,:-1]));return -jnp.take_along_axis(l,x[:,1:,None],-1).mean()
# Muon（二维隐藏矩阵）+ AdamW（其余）
isM=lambda n:n[0] in 'qoud'
def orth(G):
    t=G.shape[0]>G.shape[1];X=G.T if t else G;X=X/(jnp.linalg.norm(X)+1e-7)
    for _ in range(5): X=1.5*X-.5*(X@X.T)@X if False else 3.4445*X-4.7750*(X@X.T)@X+2.0315*(X@X.T)@((X@X.T)@X)
    return X.T if t else X
@jax.jit
def step(p,s,x,t):
    l,g=jax.value_and_grad(loss)(p,x);w=jnp.minimum(1,t/200);c=.02+.98*.5*(1+jnp.cos(math.pi*jnp.minimum(1,t/STEPS)));lr=w*c
    P,S={},{}
    for n in p:
        m,v=s[n]
        if isM(n):
            m=.95*m+g[n];u=orth(g[n]+.95*m)*max(1,(p[n].shape[0]/p[n].shape[1]))**.5
            P[n]=p[n]*(1-lr*.02*.05)-lr*.02*u;S[n]=(m,v)
        else:
            m=.9*m+.1*g[n];v=.99*v+.01*g[n]**2
            P[n]=p[n]-lr*2e-3*(m/(1-.9**t)/(jnp.sqrt(v/(1-.99**t))+1e-8)+(.02*p[n] if n=='e' else 0));S[n]=(m,v)
    return P,S,l
ev=jax.jit(loss)
def val(p): return float(np.average([ev(p,VA[k][:240]) for k in range(4)],weights=tok))
p=init(k);s={n:(jnp.zeros_like(a),jnp.zeros_like(a)) for n,a in p.items()}
print('params',sum(a.size for a in p.values()),flush=True)
rng=np.random.default_rng(0);pr=tok/tok.sum();CK=set([0,1,3,10,30,60,100,150,200,300,400,450,500,550,600,650,700,800,1000,1300,1700,2200,3000,4000,5500,7500]+[STEPS])
t0=time.time();ema=None
perm=[rng.permutation(len(r)) for r in TR];ptr=[0]*4
def batch():
    k=rng.choice(4,p=pr);n=Bt//TR[k].shape[1]
    if ptr[k]+n>len(TR[k]): perm[k]=rng.permutation(len(TR[k]));ptr[k]=0
    x=TR[k][perm[k][ptr[k]:ptr[k]+n]];ptr[k]+=n;return x
def save(t):
    v=val(p);pickle.dump({n:np.asarray(a,np.float32) for n,a in p.items()},open(f'ck/{t}.pkl','wb'));print('CK',t,round(v,4),int(time.time()-t0),flush=True)
import os;os.makedirs('ck',exist_ok=True);save(0)
for t in range(1,STEPS+1):
    p,s,l=step(p,s,batch(),float(t));ema=float(l) if ema is None else .97*ema+.03*float(l)
    if t%50==0: print(t,round(ema,4),int(time.time()-t0),flush=True)
    if t in CK and not (len(sys.argv)>2): save(t)
