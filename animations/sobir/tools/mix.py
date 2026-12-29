#!/usr/bin/env python3
"""Mix voice clips, music and SFX for Sobir bobo 2-qism and mux with rendered frames.
usage: python3 tools/mix.py <work> <frames_dir> <out.mp4>"""
import json, subprocess, sys, os

work, frames, out = sys.argv[1], sys.argv[2], sys.argv[3]
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
T = json.loads(open(os.path.join(root, 'timeline.js')).read().split('=', 1)[1].strip().rstrip(';'))
dur = T['dur']
sh = {s['id']: s for s in T['shots']}
SFX = os.path.join(root, 'sfx')
at = lambda sid, off=0.0: sh[sid]['t0'] + off

# (file, time, volume, length or None)
events = [
    ('broom', 0.0, 0.45, sh['B1']['t1']),
    ('rumble', at('S1', 0.05), 0.9, None),
    ('cup', at('B2', 0.15), 0.9, 3.6),
    ('rumble', at('G1', 0.0), 0.35, 3.3),
    ('impact', at('W1', 0.75), 1.2, None), ('impact', at('W1', 1.1), 0.6, None),
    ('rumble', at('B3', 0.0), 0.45, 4.2),
    ('spin', at('B4', 0.1), 1.3, None), ('impact', at('B4', 0.55), 0.7, None),
    ('crack', at('B5', 0.3), 1.3, None),
    ('rumble', at('S2', 0.0), 0.6, None),
    ('impact', sh['S2']['le'] + 0.15, 0.55, None),
]

inputs, filt = [], []
def inp(path):
    inputs.extend(['-i', path]); return len(inputs) // 2 - 1

QUIET = {'B5'}
def lufs(path):
    r = subprocess.run(['ffmpeg', '-i', path, '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr
    return float([l for l in r.splitlines() if ' I:' in l][-1].split()[1])
vl = []
for s in T['shots']:
    cp = os.path.join(work, 'clips', s['id'] + '.wav'); i = inp(cp)
    gain = min(16.0, max(-8.0, (-21.0 if s['id'] in QUIET else -18.5) - lufs(cp)))
    d = int(round(s['ls'] * 1000))
    filt.append(f'[{i}:a]aresample=48000,aformat=channel_layouts=mono,volume={gain:.2f}dB,alimiter=limit=0.89:level=false,adelay={d}:all=1,apad[v{i}]'); vl.append(f'[v{i}]')
filt.append(f"{''.join(vl)}amix=inputs={len(vl)}:normalize=0,atrim=0:{dur},asplit=2[voice][vkey]")

mi = inp(os.path.join(SFX, 'music.mp3'))
filt.append(f'[{mi}:a]aresample=48000,atrim=0:{dur},volume=0.12,afade=t=in:d=1.0,afade=t=out:st={dur-2.2}:d=2.2,aformat=channel_layouts=stereo[mus]')
filt.append('[mus][vkey]sidechaincompress=threshold=0.015:ratio=10:attack=15:release=500:makeup=1[musd]')

sx = []
for name, t, vol, ln in events:
    i = inp(os.path.join(SFX, name + '.mp3'))
    trim = f'atrim=0:{ln},afade=t=out:st={max(0, ln - 0.5)}:d=0.5,' if ln else ''
    filt.append(f"[{i}:a]aresample=48000,{trim}volume={vol},aformat=channel_layouts=stereo,adelay={int(max(0, t) * 1000)}:all=1,apad[s{i}]"); sx.append(f'[s{i}]')
filt.append(f"{''.join(sx)}amix=inputs={len(sx)}:normalize=0,atrim=0:{dur}[sfx]")

filt.append('[voice]aformat=channel_layouts=stereo[vo2]')
filt.append(f'[vo2][musd][sfx]amix=inputs=3:normalize=0,atrim=0:{dur},loudnorm=I=-15:TP=-1.5:LRA=11,aresample=48000[aout]')

wav = os.path.join(work, 'mix.wav')
subprocess.run(['ffmpeg', '-v', 'error', '-y', *inputs, '-filter_complex', ';'.join(filt), '-map', '[aout]', '-ar', '48000', wav], check=True)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-framerate', '24', '-i', os.path.join(frames, '%05d.jpg'), '-i', wav,
                '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', '-profile:v', 'high', '-movflags', '+faststart',
                '-c:a', 'aac', '-b:a', '192k', '-shortest', out], check=True)
print('ok', out)
