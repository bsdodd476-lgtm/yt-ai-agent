import numpy as np, scipy.signal as sg, scipy.io.wavfile as wf
SR=48000; DUR=32.5; N=int(SR*DUR)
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
# G major, playful
G3,A3,B3,C4,D4,E4,G4,A4,B4,D5,E5,G5=196.0,220.0,246.9,261.6,293.7,329.6,392.0,440.0,493.9,587.3,659.3,784.0
def beep(t0,f,d=0.12,g=1,pan=0):
    t=tt(d); x=sg.square(2*np.pi*f*t)*np.minimum(1,t/0.005)*np.minimum(1,(d-t)/0.01); add(lp(x,3500),t0,0.06*g,pan)
def click(t0,g=1,pan=0):
    x=hp(noise(0.02),1500)*env(int(0.02*SR),0.0005,0.004); add(x,t0,0.7*g,pan)
def glitch(t0,d,g=1):
    for k in range(int(d*30)):
        if rng.uniform()<0.5: beep(t0+k/30,rng.uniform(300,2400),0.03,0.9*g,rng.uniform(-0.7,0.7))
    n=noise(d); add(bp(n,800,6000)*0.25*(rng.uniform(size=len(n))>0.7),t0,0.3*g)
def bootup(t0,d,g=1):
    t=tt(d); f=80*2**(t/d*4); x=sg.sawtooth(2*np.pi*np.cumsum(f)/SR)*(t/d); add(lp(x,2500),t0,0.06*g)

# ───────── Xumcha 3-qism: night courtyard, New Year's eve ─────────
D4,E4,F4,G4,A4,Bb4,C5,D5,E5,F5,A3,C4,G3=293.7,329.6,349.2,392.0,440.0,466.2,523.3,587.3,659.3,698.5,220.0,261.6,196.0
def squelch(t0,d=0.25,g=1):
    n=noise(d); t=np.arange(len(n))/SR; f=np.linspace(900,250,len(n))
    x=lp(n,700)*(0.6+0.4*np.sin(2*np.pi*(18+12*t)*t))*np.sin(np.pi*t/d)
    add(x,t0,0.5*g,rng.uniform(-0.3,0.3))
def splat(t0,g=1):
    t=tt(0.5); x=lp(noise(0.5),500)*env(len(t),0.002,0.07)*1.6+np.sin(2*np.pi*(90+60*np.exp(-t*25))*t)*env(len(t),0.002,0.12)
    add(x,t0,0.55*g)
def jingle(t0,d,g=1,dens=26):
    for k in range(int(d*dens)):
        bell(t0+rng.uniform(0,d),rng.uniform(2200,4200),0.35,0.5*g,rng.uniform(-0.6,0.6))
def rustle(t0,d,g=1):
    for k in range(int(d*14)):
        x=bp(noise(0.05),2000,7000)*env(int(0.05*SR),0.002,0.015); add(x,t0+k/14+rng.uniform(0,0.03),0.35*g,rng.uniform(-0.5,0.5))
def slide(t0,f0,f1,d,g=1):
    t=tt(d); f=f0*(f1/f0)**(t/d); x=sg.sawtooth(2*np.pi*np.cumsum(f)/SR)*(0.7+0.3*np.sin(2*np.pi*5.5*t))
    e=np.minimum(1,t/0.04)*np.minimum(1,(d-t)/0.1); add(lp(x,1400)*e,t0,0.13*g)
def doira(t0,bars,g=1,beat_=0.5):
    # dum . tak tak | dum . tak .
    pat=[(0,'D'),(0.5,'T'),(0.75,'T'),(1.0,'D'),(1.5,'T')]
    for b in range(bars):
        for o,k in pat:
            tt0=t0+b*2*beat_+o*beat_*2/2
            if k=='D': drum(tt0,0.55*g,62)
            else:
                x=hp(noise(0.08),1800)*env(int(0.08*SR),0.001,0.02); add(x,tt0,0.28*g,0.2); drum(tt0,0.15*g,180)
def crickets(t0,d,g=1):
    for k in range(int(d*3)):
        tc=t0+k/3+rng.uniform(0,0.1); f=rng.uniform(4200,4700)
        for j in range(3):
            t=tt(0.03); x=np.sin(2*np.pi*f*t)*np.sin(np.pi*t/0.03); add(x,tc+j*0.045,0.02*g,rng.uniform(-0.8,0.8))
wind=lp(noise(DUR),400)*0.035; L+=wind; R+=np.roll(wind,2000)
crickets(0,21.5,1.0)
# S0 HOOK: sack slam + coins
drum(0.0,0.6,55); whoosh(0.1,0.3,0.6,False)
boom(0.38,1.0); drum(0.38,1.0,48); jingle(0.40,0.6,1.0)
for t0,f in [(0.9,D4),(1.15,F4),(1.4,A4),(1.9,G4),(2.4,F4),(2.9,E4)]: pluck(t0,f,1.0,0.7,0.2)
drone(0.4,3.2,73.4,0.8,500)
# S1: boy refuses
for t0,f in [(3.7,A4),(3.95,A4),(4.2,G4),(5.0,F4),(5.5,D4)]: pluck(t0,f,0.9,0.75,-0.2)
drum(3.95,0.5,70); drum(4.45,0.35,70)
# S2: money fan + greedy bling
rustle(7.35,1.6,1.0); bell(7.4,A4*2,1.2,0.7); bell(7.55,D5*2,1.2,0.6)
doira(7.2,3,0.7,0.6)
for t0,f in [(7.6,D5),(8.0,C5),(8.4,A4),(8.8,Bb4),(9.2,A4),(9.8,F4)]: pluck(t0,f,1.0,0.6,0.25)
# S3: grandpa, warm
drone(10.7,3.6,73.4,0.9,450)
for t0,f in [(10.9,D4),(11.5,F4),(12.1,A4),(12.7,G4),(13.3,F4)]: pluck(t0,f,1.6,0.65,-0.1); bell(t0+0.3,f*2,1.0,0.25)
# S4: clay handoff (wet squelch)
squelch(15.25,0.3,1.0); squelch(15.9,0.25,0.8)
slide(16.4,220,165,0.6,1.0)
doira(14.2,3,0.55,0.6)
# S5: squeeze -> collapse -> drip, comic wah-wah
squelch(18.05,0.35,1.1); squelch(18.45,0.35,1.2); squelch(18.75,0.3,1.0)
splat(18.95,1.0); splat(19.52,0.7)
slide(19.7,233,220,0.45,1.1); slide(20.2,220,207,0.45,1.1); slide(20.7,207,155,0.8,1.2)
# fireworks (whistle 0.7 s before each burst)
for tb,pn in [(21.75,-0.4),(23.3,0.4),(24.6,-0.1),(25.7,0.3),(26.8,-0.35),(27.9,0.05),(29.1,-0.2),(29.8,0.35),(30.5,-0.4),(31.2,0.05)]:
    whistle(tb-0.7,0.65,0.8,900,2400); bang(tb,0.55,pn)
# S6–S8: festive New Year music
doira(21.6,10,0.9,0.5)
tune=[(21.7,D4),(21.95,F4),(22.2,A4),(22.7,G4),(22.95,F4),(23.2,E4),(23.7,D4),(24.2,A4),(24.45,Bb4),(24.7,A4),(25.2,G4),
      (25.6,D5),(25.85,C5),(26.1,A4),(26.6,Bb4),(26.85,A4),(27.1,G4),(27.6,A4),(28.1,D5),(28.35,E5),(28.6,F5),(29.1,E5),
      (29.5,D5),(29.75,A4),(30.0,D5),(30.5,F5),(31.0,E5),(31.5,D5)]
for t0,f in tune: pluck(t0,f,1.0,0.8,0.15); bell(t0,f*2,0.6,0.18,-0.3)
for t0,f in [(25.5,D4),(27.5,G3*2),(29.4,A3*2),(31.4,D4)]: chime(t0,f,0.7)
sting(31.9,0.7)
# ---- reverb
ir_t=np.arange(int(1.8*SR))/SR; ir=rng.standard_normal(len(ir_t))*np.exp(-ir_t/0.45); ir=lp(ir,5000); ir/=np.sqrt(np.sum(ir**2))
wetL=sg.fftconvolve(L,ir)[:N]; wetR=sg.fftconvolve(R,ir[::-1].copy()*0+np.roll(ir,300))[:N]
L2=L+0.35*wetL; R2=R+0.35*wetR
st=np.stack([L2,R2],1)
fade=np.ones(N); f=int(0.4*SR); fade[-f:]=np.linspace(1,0,f); st*=fade[:,None]
st/=np.max(np.abs(st))*1.12
wf.write('music.wav',SR,(st*32767).astype(np.int16))
print('ok',st.shape)
