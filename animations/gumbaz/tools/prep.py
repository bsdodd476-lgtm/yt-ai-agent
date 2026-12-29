# Cut, pitch and time every line; write per-episode timeline (with mouth envelopes) as JS.
import json, subprocess, os, sys, wave, struct, math
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
WORK = sys.argv[1]  # scratch dir
os.makedirs(f'{WORK}/clips', exist_ok=True)
L = json.load(open(f'{ROOT}/lines.json'))
PITCH = {'N': None, 'A': 1.30, 'M': 1.12, 'R': 1.28, 'U': 0.94}
EXTRA = {'N2': 0.8, 'N3': 1.2, 'R1': 0.3, 'A3': 0.3, 'M2': 0.2, 'N7': 0.8, 'N10': 1.4, 'A6': 0.4, 'R5': 0.3, 'N8': 0.6, 'N9': 0.6, 'U7': 0.4}
FPS = 30
def run(*a): subprocess.run(a, check=True, capture_output=True)
def dur(p):
    return float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',p],capture_output=True,text=True).stdout)
def envelope(p):
    raw = subprocess.run(['ffmpeg','-v','error','-i',p,'-ac','1','-ar','8000','-f','s16le','-'],capture_output=True).stdout
    n = len(raw)//2; s = struct.unpack(f'<{n}h', raw); hop = 8000//FPS; out=[]
    for i in range(0, n, hop):
        seg = s[i:i+hop]; out.append(math.sqrt(sum(x*x for x in seg)/max(1,len(seg)))/32768)
    m = max(out) or 1
    return [round(min(1, v/m*1.6), 2) for v in out]
for k, (spk, s, e, text) in L['lines'].items():
    out = f'{WORK}/clips/{k}.wav'
    if os.path.exists(out): continue
    af = [f'atrim={max(0,s-0.05)}:{e+0.15}', 'asetpts=PTS-STARTPTS']
    if PITCH[spk]: af.append(f'rubberband=pitch={PITCH[spk]}:formant=preserved' if spk!='U' else f'rubberband=pitch={PITCH[spk]}')
    if spk == 'R': af.append('aecho=0.8:0.6:45|90:0.25|0.15')
    af += ['afade=t=in:d=0.03', 'areverse,afade=t=in:d=0.08,areverse', 'aresample=48000']
    run('ffmpeg','-y','-v','error','-i',f'{ROOT}/vo/{spk}.mp3','-af',','.join(af),'-ac','1',out)
TL = {}
for ep, keys in L['episodes'].items():
    t = 1.2 if ep else 0; shots = []
    for i, k in enumerate(keys):
        spk, s, e, text = L['lines'][k]; d = dur(f'{WORK}/clips/{k}.wav')
        lead = 0.25
        t0 = t; ls = t0 + lead + (1.0 if i == 0 else 0); le = ls + d
        t1 = le + 0.35 + EXTRA.get(k, 0)
        shots.append(dict(id=k, spk=spk, text=text, t0=round(t0,3), t1=round(t1,3), ls=round(ls,3), le=round(le,3), env=envelope(f'{WORK}/clips/{k}.wav')))
        t = t1
    if i == 0: pass
    shots[0]['t0'] = 0
    TL[ep] = dict(shots=shots, end=round(t,3), dur=round(t + 3.0, 3))
    print(ep, 'duration', TL[ep]['dur'])
open(f'{ROOT}/timeline.js','w').write('window.TIMELINE = ' + json.dumps(TL) + ';\n')
