#!/usr/bin/env python3
"""Cut + process voice lines, lay out shots, write timeline.js (with word timings and mouth envelopes).
usage: python3 tools/prep.py <work_dir> [lines.json vo_dir timeline.js]"""
import json, subprocess, os, sys, struct, math
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
WORK = sys.argv[1]; os.makedirs(f'{WORK}/clips', exist_ok=True)
LINES = sys.argv[2] if len(sys.argv) > 2 else 'lines.json'; VO = sys.argv[3] if len(sys.argv) > 3 else 'vo'; TLOUT = sys.argv[4] if len(sys.argv) > 4 else 'timeline.js'
L = json.load(open(f'{ROOT}/{LINES}'))
FX = {
    'B': 'rubberband=pitch=0.95:formant=preserved',
    'S': 'rubberband=pitch=0.74,aecho=0.8:0.7:70|140:0.35|0.22,bass=g=5,volume=1.3',
    'G': 'rubberband=pitch=1.04:formant=preserved',
    'W': 'rubberband=pitch=0.82,aecho=0.6:0.5:35:0.25,acrusher=bits=10:mix=0.25',
}
def run(*a): subprocess.run(a, check=True, capture_output=True)
def dur(p): return float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', p], capture_output=True, text=True).stdout)
def envelope(p, fps=24):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-ac', '1', '-ar', '8000', '-f', 's16le', '-'], capture_output=True).stdout
    n = len(raw) // 2; s = struct.unpack(f'<{n}h', raw); hop = 8000 // fps; out = []
    for i in range(0, n, hop):
        seg = s[i:i + hop]; out.append(math.sqrt(sum(x * x for x in seg) / max(1, len(seg))) / 32768)
    m = max(out) or 1
    return [round(min(1, v / m * 1.5), 2) for v in out]
t = 0; shots = []
for sh in L['shots']:
    spk, src, s, e = sh['spk'], sh['src'], sh['s'], sh['e']
    out = f'{WORK}/clips/{sh["id"]}.wav'
    af = [f'atrim={max(0, s - 0.06)}:{e + 0.12}', 'asetpts=PTS-STARTPTS', FX[spk], 'afade=t=in:d=0.03', 'areverse,afade=t=in:d=0.08,areverse', 'aresample=48000']
    run('ffmpeg', '-y', '-v', 'error', '-i', f'{ROOT}/{VO}/{src}.mp3', '-af', ','.join(af), '-ac', '1', out)
    d = dur(out); ls = t + sh['lead']; le = ls + d
    words = [{'w': w, 't': round(ls + (wt - s) + 0.06, 3)} for w, wt in sh['words']]
    shots.append(dict(id=sh['id'], spk=spk, big=sh.get('big', False), text=sh['text'], t0=round(t, 3), t1=round(t + sh['dur'], 3), ls=round(ls, 3), le=round(le, 3), words=words, env=envelope(out)))
    assert le < t + sh['dur'] + 0.01, (sh['id'], le, t + sh['dur'])
    t += sh['dur']
TL = dict(shots=shots, end=round(t, 3), dur=round(t + L.get('hold', 1.6), 3))
open(f'{ROOT}/{TLOUT}', 'w').write('window.TIMELINE = ' + json.dumps(TL) + ';\n')
print('duration', TL['dur'])
