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

def crackle(t0,d,g=1,dens=60):
    for k in range(int(d*dens)):
        x=hp(noise(0.015),3000)*env(int(0.015*SR),0.0005,0.004)
        add(x,t0+rng.uniform(0,d),0.35*g*rng.uniform(0.3,1),rng.uniform(-0.9,0.9))
def bang(t0,g=1,pan=0):
    t=tt(1.6); x=lp(noise(1.6),1800)*env(len(t),0.001,0.18)*1.4+np.sin(2*np.pi*(55+40*np.exp(-t*20))*t)*env(len(t),0.002,0.35)
    add(x,t0,0.55*g,pan); crackle(t0+0.15,1.0,0.6*g,70)
def whistle(t0,d,g=1,f0=900,f1=2600):
    t=tt(d); f=f0+(f1-f0)*(t/d)**1.5; x=np.sin(2*np.pi*np.cumsum(f)/SR)*np.minimum(1,t/0.05)*np.minimum(1,(d-t)/0.05)
    add(x+bp(noise(d),f1*0.8,min(f1*1.3,20000))*0.3,t0,0.07*g)
def zap(t0,g=1):
    t=tt(0.35); x=sg.square(2*np.pi*(120+80*np.sin(2*np.pi*31*t))*t)*env(len(t),0.001,0.09); add(lp(x,3000),t0,0.25*g,rng.uniform(-0.6,0.6))
def powerdown(t0,d,g=1):
    t=tt(d); f=220*np.exp(-t*1.6)+30; x=sg.sawtooth(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*0.9); add(lp(x,900),t0,0.18*g)
def tick(t0,g=1):
    x=hp(noise(0.03),2500)*env(int(0.03*SR),0.0005,0.006); add(x,t0,0.6*g,0.3)
def crunch(t0,d,rate=2.2,g=1):
    for k in range(int(d*rate)):
        x=bp(noise(0.16),600,3500)*env(int(0.16*SR),0.01,0.05); add(x,t0+k/rate,0.45*g,(-1)**k*0.25)
def chime(t0,f,g=1):
    t=tt(4.0); x=sum(np.sin(2*np.pi*f*h*t)*a*np.exp(-t*(0.6+h*0.3)) for h,a in [(1,1),(2.0,0.5),(3.01,0.35),(4.2,0.2)])
    add(x,t0,0.16*g)
# melody notes (D major)
D4,E4,F4,G4,A4,B4,C5,D5,E5,F5,A5=293.7,329.6,370.0,392.0,440.0,493.9,554.4,587.3,659.3,740.0,880.0
wind=lp(noise(DUR),450)*0.06; L+=wind; R+=np.roll(wind,2000)
# S1: festive bells -> pop -> power down
for i,f in enumerate([D5,F5,A5]): bell(0.0+i*0.1,f,1.0,0.8,(-1)**i*0.3)
for t0 in [0.36,0.42,0.5,0.6,0.73,0.9]: zap(t0,0.9)
crackle(0.36,0.8,0.9,90); boom(0.38,0.5); powerdown(0.4,2.5,1.0)
for k in range(6): drum(1.2+k*0.45,0.55,60)
# S2: clock ticking, tense
drone(4,4.2,73.4,0.9,600)
for k in range(8): tick(4.0+k*0.5,1.0)
chime(6.7,146.8,0.7)
# S3: footsteps in snow, calm dutar
crunch(8.1,3.8,2.2,1.0)
for t0,f in [(8.3,D4),(8.8,F4),(9.3,E4),(9.9,D4),(10.6,A4*0.5),(11.0,G4*0.5*2),(11.5,A4)]: pluck(t0,f,1.4,0.9,-0.2)
# S4: pour + shimmer
pour(12.9,2.9,1.4)
for i,f in enumerate([A4,D5,F5,A5]): bell(13.4+i*0.55,f,2.2,0.7,(-1)**i*0.4)
# S5: light climbs, riser, midnight chime
riser(16.2,3.4,0.9)
for i,f in enumerate([D4,E4,F4,G4,A4,B4,C5,D5]): bell(16.4+i*0.4,f*2,1.6,0.6,(-1)**i*0.4)
chime(19.5,146.8,1.3); chime(19.5,220,0.6)
# S6..S7: star burst + fireworks + festive tune
boom(20.3,0.8); crackle(20.3,1.0,0.8,90)
for t0 in [20.6,21.4,22.2,23.0,24.2,24.8,25.5,26.1,26.8,27.4]: whistle(t0-0.85,0.8,0.7); bang(t0,0.75 if t0<24 else 0.5,rng.uniform(-0.6,0.6))
tune=[(20.4,D5),(20.7,F5),(21.0,A5),(21.6,F5),(21.9,A5),(22.2,D5*2),(22.8,A5),(23.2,F5),(23.5,E5),(23.8,D5),
      (24.2,D5),(24.5,E5),(24.8,F5),(25.4,E5),(25.7,D5),(26.0,A4),(26.6,B4),(26.9,C5),(27.2,D5),(27.6,A4)]
for t0,f in tune: pluck(t0,f,1.2,0.8,0.15); bell(t0,f*2,0.8,0.25,-0.3)
for k in range(15): drum(20.4+k*0.5,0.5 if k%2 else 0.75,70)
# S8: red rocket, eyes open
whistle(27.95,0.95,1.0,700,1800); boom(28.9,1.2); bang(28.9,0.8); sting(29.0,1.0); growl(29.6,2.4,1.0); drone(29.0,7.0,73.4,1.2,700)
# S9: sip, drums, KEYINGISI sting
pour(32.4,0.5,0.6)
for t0,f in [(32.3,D4),(33.0,F4*0.94),(33.7,A4*0.5)]: pluck(t0,f,1.6,0.7)
drum(33.9,0.8,50); drum(34.4,0.9,50); sting(34.8,1.1)
# ---- reverb
ir_t=np.arange(int(1.8*SR))/SR; ir=rng.standard_normal(len(ir_t))*np.exp(-ir_t/0.45); ir=lp(ir,5000); ir/=np.sqrt(np.sum(ir**2))
wetL=sg.fftconvolve(L,ir)[:N]; wetR=sg.fftconvolve(R,ir[::-1].copy()*0+np.roll(ir,300))[:N]
L2=L+0.35*wetL; R2=R+0.35*wetR
st=np.stack([L2,R2],1)
fade=np.ones(N); f=int(0.4*SR); fade[-f:]=np.linspace(1,0,f); st*=fade[:,None]
st/=np.max(np.abs(st))*1.12
wf.write('music.wav',SR,(st*32767).astype(np.int16))
print('ok',st.shape)
