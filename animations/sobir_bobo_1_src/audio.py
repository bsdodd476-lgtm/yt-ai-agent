import numpy as np, scipy.signal as sg, scipy.io.wavfile as wf
SR=48000; DUR=36.0; N=int(SR*DUR)
rng=np.random.default_rng(7)
L=np.zeros(N); R=np.zeros(N)
def tt(d): return np.arange(int(d*SR))/SR
def add(sig,t0,g=1.0,pan=0.0):
    i=int(t0*SR); j=min(N,i+len(sig)); s=sig[:j-i]*g
    L[i:j]+=s*np.sqrt((1-pan)/2); R[i:j]+=s*np.sqrt((1+pan)/2)
def env(n,a,d,sr=SR):
    t=np.arange(n)/sr; return np.minimum(1,t/max(a,1e-4))*np.exp(-t/d)
def lp(x,f,o=2): b,a=sg.butter(o,f/(SR/2)); return sg.lfilter(b,a,x)
def hp(x,f,o=2): b,a=sg.butter(o,f/(SR/2),'high'); return sg.lfilter(b,a,x)
def bp(x,f1,f2,o=2): b,a=sg.butter(o,[f1/(SR/2),f2/(SR/2)],'band'); return sg.lfilter(b,a,x)
def noise(d): return rng.standard_normal(int(d*SR))
# ---- instruments
def thunder(t0,g=1):
    n=noise(4.0); e=env(len(n),0.01,0.9); x=lp(n,600)*e*3+lp(n,120)*env(len(n),0.05,1.8)*6
    crack=hp(noise(0.25),1500)*env(int(0.25*SR),0.001,0.05)*1.2
    add(x,t0,0.5*g); add(crack,t0,0.6*g)
def boom(t0,g=1):
    t=tt(3.0); f=60*np.exp(-t*2)+30; ph=2*np.pi*np.cumsum(f)/SR
    x=np.sin(ph)*env(len(t),0.003,0.8)*1.2 + lp(noise(3.0),900)*env(len(t),0.002,0.35)*1.5
    add(x,t0,0.8*g)
def whoosh(t0,d,g=1,up=True):
    n=noise(d); t=np.arange(len(n))/SR; e=np.sin(np.pi*t/d)**2
    fc=np.linspace(300,3000,len(n)) if up else np.linspace(3000,300,len(n))
    out=np.zeros(len(n)); blk=2400
    for k in range(0,len(n),blk):
        f=fc[k]; out[k:k+blk]=bp(n[k:k+blk],f*0.6,min(f*1.6,20000))
    add(out*e,t0,0.35*g)
def growl(t0,d,g=1):
    t=tt(d); n=lp(noise(d),200)*4; m=0.5+0.5*np.sin(2*np.pi*13*t)
    sub=np.sin(2*np.pi*(42+4*np.sin(2*np.pi*0.7*t))*t)
    e=np.minimum(1,t/0.15)*np.minimum(1,(d-t)/0.3)
    add((n*m+sub*0.8)*e,t0,0.45*g)
def pour(t0,d,g=1):
    n=noise(d); t=np.arange(len(n))/SR
    x=bp(n,1800,4500)*(0.6+0.4*np.sin(2*np.pi*7*t)*np.sin(2*np.pi*2.3*t))
    e=np.minimum(1,t/0.1)*np.minimum(1,(d-t)/0.2); add(x*e,t0,0.25*g,0.2)
def pluck(t0,f,d=1.6,g=1,pan=0):
    n=int(d*SR); p=int(SR/f); buf=rng.uniform(-1,1,p); out=np.zeros(n)
    for i in range(n):
        out[i]=buf[i%p]; buf[i%p]=0.5*(buf[i%p]+buf[(i+1)%p])*0.996
    add(lp(out,4000),t0,0.35*g,pan)
def drum(t0,g=1,f=70):
    t=tt(0.8); ph=2*np.pi*np.cumsum(f*(1+1.5*np.exp(-t*30)))/SR
    x=np.sin(ph)*env(len(t),0.002,0.25)+lp(noise(0.8),400)*env(len(t),0.001,0.05)*0.6
    add(x,t0,0.55*g)
def bell(t0,f,d=2.5,g=1,pan=0):
    t=tt(d); x=sum(np.sin(2*np.pi*f*h*t)*a for h,a in [(1,1),(2.76,0.4),(5.4,0.2)])*env(len(t),0.003,0.7)
    add(x,t0,0.12*g,pan)
def drone(t0,d,f,g=1,bright=600):
    t=tt(d); x=sg.sawtooth(2*np.pi*f*t)+sg.sawtooth(2*np.pi*f*1.006*t)+0.5*sg.sawtooth(2*np.pi*f*0.5*t)
    x=lp(x,bright); e=np.minimum(1,t/0.8)*np.minimum(1,(d-t)/0.8); add(x*e,t0,0.07*g)
def riser(t0,d,g=1):
    t=tt(d); f=200*2**(t/d*3); x=np.sin(2*np.pi*np.cumsum(f)/SR)*(t/d)**2; add(x,t0,0.12*g); whoosh(t0,d,0.7*g)
def sting(t0,g=1):
    boom(t0,0.9*g)
    for f in [73.4,110,146.8]:
        t=tt(3.5); x=sg.sawtooth(2*np.pi*f*t)*env(len(t),0.01,1.4); add(lp(x,1500),t0,0.12*g)
def steps(t0,d,rate=7,g=1):
    for k in range(int(d*rate)):
        x=lp(noise(0.06),900)*env(int(0.06*SR),0.001,0.015); add(x,t0+k/rate+rng.uniform(0,0.03),0.25*g,rng.uniform(-0.8,0.8))
# ---- score (scenes of 4 s)
D=4
# bed: dark drone throughout, D
drone(0,16.5,73.4,1.0); drone(16,8.5,73.4,1.2,900); drone(24,12,73.4,0.8,500)
wind=lp(noise(DUR),500)*0.08; L+=wind; R+=np.roll(wind,2000)
# S1 panic
thunder(0.05,1.2); thunder(2.25,0.8); steps(0.2,3.6,9,1.0)
for k in range(8): drum(0.0+k*0.5,0.7 if k%2 else 1.0)
# S2 demon
boom(4.0,0.8); growl(4.35,2.8,1.1)
for k in range(8): drum(4+k*0.5,0.9 if k%2==0 else 0.5,60)
for k in range(5): whoosh(4.2+k*0.7,0.5,0.6,k%2==0)
# S3 teahouse calm: dutar motif (D Phrygian-ish)
notes=[(8.1,293.7),(8.45,349.2),(8.8,329.6),(9.2,293.7),(9.9,220),(10.3,261.6),(10.6,293.7),(11.2,233.1),(11.5,220)]
for t0,f in notes: pluck(t0,f,1.4,1.0,-0.2)
for t0,f in notes[::2]: pluck(t0,f/2,1.6,0.6,0.2)
pour(8.6,2.6,1.2)
# S4 guards tense
for k in range(8): drum(12+k*0.5,0.6 if k%2 else 0.9,65)
whoosh(13.2,0.6,0.4); boom(14.6,0.3)
# S5 fist
riser(16.0,1.4,1.2); growl(16.4,2.6,1.2); boom(17.45,0.9); thunder(17.5,0.6)
for k in range(6): drum(18+k*0.333,0.9,55)
# S6 gold glow
for i,f in enumerate([587.3,698.5,880,1174.7,1396.9]): bell(20.9+i*0.35,f,2.5,1.0,(-1)**i*0.4)
riser(21.5,2.4,0.9)
for t0,f in [(20.2,293.7),(21.0,349.2),(22.0,440)]: pluck(t0,f,1.6,0.7)
# S7 swing + hit
whoosh(24.25,0.8,1.6,True); boom(25.0,1.5); thunder(25.02,0.5)
for i in range(14): bell(25.05+i*0.07,1200+rng.uniform(0,1500),1.2,0.35,rng.uniform(-1,1))
# S8 aftermath shimmer
for i in range(10): bell(28.2+i*0.35,900+rng.uniform(0,900),2.0,0.4,rng.uniform(-1,1))
drone(28,4,146.8,0.6,1200)
# S9 calm then eyes
for t0,f in [(32.1,293.7),(32.5,261.6),(32.9,220),(33.3,233.1)]: pluck(t0,f,1.6,0.9)
growl(33.6,1.6,0.5); drum(33.7,0.8,50); drum(34.3,0.9,50)
sting(34.8,1.1)
# ---- reverb
ir_t=np.arange(int(1.8*SR))/SR; ir=rng.standard_normal(len(ir_t))*np.exp(-ir_t/0.45); ir=lp(ir,5000); ir/=np.sqrt(np.sum(ir**2))
wetL=sg.fftconvolve(L,ir)[:N]; wetR=sg.fftconvolve(R,ir[::-1].copy()*0+np.roll(ir,300))[:N]
L2=L+0.35*wetL; R2=R+0.35*wetR
st=np.stack([L2,R2],1)
fade=np.ones(N); f=int(0.4*SR); fade[-f:]=np.linspace(1,0,f); st*=fade[:,None]
st/=np.max(np.abs(st))*1.12
wf.write('music.wav',SR,(st*32767).astype(np.int16))
print('ok',st.shape)
