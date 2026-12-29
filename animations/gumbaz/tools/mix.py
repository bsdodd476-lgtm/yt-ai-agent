#!/usr/bin/env python3
"""Mix voice clips, music, ambience and SFX for one episode and mux with rendered frames.
usage: python3 tools/mix.py <ep> <work> <frames_dir> <out.mp4>"""
import json, subprocess, sys, os

ep, work, frames, out = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4]
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
T = json.loads(open(os.path.join(root, 'timeline.js')).read().split('=', 1)[1].strip().rstrip(';'))[ep]
dur = T['dur']
sh = {s['id']: s for s in T['shots']}
SFX = os.path.join(root, 'sfx')

SETS = {'1': {}, '2': {'N4': 'street', 'R4': 'street', 'N5': 'street'}, '3': {}, '4': {'N8': 'shop', 'N9': 'shop', 'U6': 'shop'}}
default_set = {'1': 'roof', '2': 'shop', '3': 'shop', '4': 'roof'}[ep]

def at(sid, u=0.0, off=0.0):
    s = sh[sid]; return s['t0'] + u * (s['t1'] - s['t0']) + off

# (file, time, volume)
events = {
    '1': lambda: [('sparkle', at('N2', 0.72), 0.8), ('sparkle', at('R1', 0, 0.1), 1.0), ('restore_rev', at('N3', 0.15), 0.6), ('sparkle', at('A3', 0.1), 0.4)],
    '2': lambda: [('sparkle', at('N4', 0.05), 0.5), ('sparkle', at('R4', 0.02), 0.6)] + [('sparkle', sh['U3']['ls'] + k, 0.45) for k in (1.25, 2.3, 3.3)],
    '3': lambda: [('crack', sh['N7']['ls'] + 0.12, 1.2), ('sparkle', at('R5', 0.02), 0.7)],
    '4': lambda: [('sparkle', at('N9', 0.4), 0.9), ('sparkle', at('U6', 0.05), 0.5), ('restore', at('N10', 0.3, -0.35), 1.1), ('sparkle', at('R6', 0.02), 0.7), ('sparkle', at('A8', 0.3), 0.5)],
}[ep]()

inputs, filt, mixl = [], [], []
def inp(path):
    inputs.extend(['-i', path]); return len(inputs) // 2 - 1

# voices: each line normalised to a common loudness (whispered/sad lines a little lower)
QUIET = {'R4', 'N8', 'A6', 'N9'}
def lufs(path):
    r = subprocess.run(['ffmpeg', '-i', path, '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr
    return float([l for l in r.splitlines() if ' I:' in l][-1].split()[1])
vl = []
for s in T['shots']:
    cp = os.path.join(work, 'clips', s['id'] + '.wav'); i = inp(cp)
    gain = min(16.0, max(-8.0, (-21.0 if s['id'] in QUIET else -19.0) - lufs(cp)))
    d = int(round(s['ls'] * 1000)); filt.append(f'[{i}:a]aresample=48000,aformat=channel_layouts=mono,volume={gain:.2f}dB,alimiter=limit=0.89:level=false,adelay={d}:all=1,apad[v{i}]'); vl.append(f'[v{i}]')
filt.append(f"{''.join(vl)}amix=inputs={len(vl)}:normalize=0,atrim=0:{dur},asplit=2[voice][vkey]")

# music (loop if needed)
mi = inp(os.path.join(SFX, 'music.mp3'))
filt.append(f'[{mi}:a]aresample=48000,aloop=loop=-1:size=2880000,atrim=0:{dur},volume=0.10,afade=t=in:d=1.2,afade=t=out:st={dur-2.6}:d=2.6,aformat=channel_layouts=stereo[mus]')
filt.append('[mus][vkey]sidechaincompress=threshold=0.015:ratio=10:attack=15:release=500:makeup=1[musd]')

# ambience per shot
amb = []
for s in T['shots']:
    st = SETS[ep].get(s['id'], default_set)
    f, vol = {'roof': ('wind', 0.2), 'street': ('wind', 0.12), 'shop': ('kiln', 0.18)}[st]
    if ep == '4' and s['id'] == 'N8': vol = 0.18
    t0, t1 = s['t0'], (s['t1'] if s is not T['shots'][-1] else dur)
    i = inp(os.path.join(SFX, f + '.mp3'))
    filt.append(f'[{i}:a]aresample=48000,aloop=loop=-1:size=1440000,atrim=0:{t1-t0+0.6},volume={vol},afade=t=in:d=0.3,afade=t=out:st={t1-t0+0.25}:d=0.35,aformat=channel_layouts=stereo,adelay={int(t0*1000)}:all=1,apad[am{i}]')
    amb.append(f'[am{i}]')
filt.append(f"{''.join(amb)}amix=inputs={len(amb)}:normalize=0,atrim=0:{dur}[amb]")

# sfx
sx = []
for name, t, vol in events:
    rev = name.endswith('_rev'); base = name.replace('_rev', '')
    i = inp(os.path.join(SFX, base + '.mp3'))
    filt.append(f"[{i}:a]aresample=48000,{'areverse,' if rev else ''}volume={vol},aformat=channel_layouts=stereo,adelay={int(max(0,t)*1000)}:all=1,apad[s{i}]"); sx.append(f'[s{i}]')
filt.append(f"{''.join(sx)}amix=inputs={len(sx)}:normalize=0,atrim=0:{dur}[sfx]")

filt.append('[voice]aformat=channel_layouts=stereo,volume=1.0[vo2]')
filt.append(f'[vo2][musd][amb][sfx]amix=inputs=4:normalize=0,atrim=0:{dur},loudnorm=I=-15:TP=-1.5:LRA=11,aresample=48000[aout]')

wav = os.path.join(work, f'mix{ep}.wav')
subprocess.run(['ffmpeg', '-v', 'error', '-y', *inputs, '-filter_complex', ';'.join(filt), '-map', '[aout]', '-ar', '48000', wav], check=True)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-framerate', '24', '-i', os.path.join(frames, '%05d.jpg'), '-i', wav,
                '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', '-profile:v', 'high', '-movflags', '+faststart',
                '-c:a', 'aac', '-b:a', '192k', '-shortest', out], check=True)
print('ok', out)
