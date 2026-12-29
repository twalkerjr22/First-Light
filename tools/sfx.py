#!/usr/bin/env python3
"""Cut the made sounds (ElevenLabs, assets/sfx-src/) into what the game plays: assets/sfx.json, assets/keys.json and assets/steps.json.

    python3 tools/sfx.py

  shot    one M1 shot and its roll off the woods, faded before the clip's ping (the ping is a sound of its own)
  tramp   eight single steps of a platoon in step, cut on the beat, so the game can sound one each time the drill's foot lands
  order   a short burst of typing, for an order slip
  keys    single typewriter strikes, for text that types itself out
  ping    the M1's empty clip
  steps   Mercer's and the men's boots, single steps cut from a man walking on dirt, on grass and on boards (assets/steps.json)
WAV as base64: no encoder delay, so a sound falls exactly when it is asked for.
"""
import base64, io, json, os, subprocess, wave
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'assets', 'sfx-src')


def load(name, rate):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', os.path.join(SRC, name + '.mp3'), '-ac', '1', '-ar', str(rate), '-f', 's16le', '-'], check=True, capture_output=True).stdout
    return np.frombuffer(raw, np.int16) / 32768


def pack(a, rate, peak, fin=0.002, fout=0.05):
    a = a * (peak / np.abs(a).max()); n, i, o = len(a), int(fin * rate), int(fout * rate)
    a[:i] *= np.linspace(0, 1, i); a[n - o:] *= np.cos(np.linspace(0, np.pi / 2, o)) ** 2
    b = io.BytesIO()
    with wave.open(b, 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(rate); w.writeframes((a * 32767).astype(np.int16).tobytes())
    return base64.b64encode(b.getvalue()).decode()


def loud(a, rate, hop=200):
    h = rate // hop; return np.array([np.sqrt((a[i:i + h] ** 2).mean()) for i in range(0, len(a) - h, h)])


R = 32000; a = load('m1-shot', R); out = {'shot': [pack(a[:int(1.5 * R)].copy(), R, 0.95, 0.0005, 0.5)]}

R = 22050; a = load('march', R); e = loud(a, R); best = (0, 0, 0)   # the beat: the period and phase at which the rise in loudness piles up most
d = np.maximum(0, np.diff(e, prepend=0)); d = np.convolve(d, np.hanning(9), 'same'); lo, hi = 760, 2480
for p in np.arange(100, 122, 0.1):
    for f in np.arange(0, p, 1):
        k = (lo + f + p * np.arange(0, int((hi - lo - f) / p))).astype(int); s = d[k].mean()
        if s > best[0]: best = (s, p, f)
_, p, f = best; period = p / 200; print('march: a step every %.3f s, first at %.2f' % (period, (lo + f) / 200))
steps = [(lo + f + p * i) / 200 for i in range(int((hi - lo - f) / p))]; lv = [np.sqrt((a[int(t * R):int((t + period) * R)] ** 2).mean()) for t in steps]
steps = [steps[i] for i in sorted(np.argsort(np.abs(np.array(lv) - np.median(lv)))[:8])]; print('  steps taken at', [round(t, 2) for t in steps])   # the eight most even ones
out['tramp'] = [pack(a[int((t - 0.09) * R):int((t + period - 0.02) * R)].copy(), R, 0.8, 0.04, 0.12) for t in steps]

R = 24000; a = load('typewriter', R); e = loud(a, R); on = [0.52, 1.03, 1.21, 1.57, 1.82, 2.18, 2.61, 2.99, 3.42]
at = []
for t in on:
    i = int((t - 0.06) * 200) + int(np.argmax(e[int((t - 0.06) * 200):int((t + 0.08) * 200)])); at.append(i / 200)
keys = [pack(a[int((t - 0.012) * R):int((t + 0.15) * R)].copy(), R, 0.8, 0.003, 0.05) for t in at]
json.dump(keys, open(os.path.join(ROOT, 'assets', 'keys.json'), 'w'))
burst = np.zeros(int(0.95 * R))   # typed faster than it was recorded: the same strikes, closer together, the last one let ring
for k, (t, w) in enumerate(zip(at[:7] , [0, .11, .2, .33, .42, .55, .68])):
    s = a[int((t - 0.012) * R):int((t + (0.26 if k == 6 else 0.15)) * R)]; s = s * np.minimum(1, np.linspace(6, 0, len(s))); j = int(w * R); burst[j:j + len(s)] += s[:len(burst) - j]
out['order'] = [pack(burst, R, 0.8, 0.002, 0.08)]
R = 32000; a = load('m1-ping', R); out['ping'] = [pack(a[:int(0.7 * R)].copy(), R, 0.8, 0.0005, 0.35)]
json.dump(out, open(os.path.join(ROOT, 'assets', 'sfx.json'), 'w'))
print({k: (len(v), sum(map(len, v)) // 1000) for k, v in out.items()}, 'keys', len(keys), 'KB', sum(map(len, keys)) // 1000)


def walk(name, hp, dn, back, long, n=7, hot=0.2):   # single steps out of a man walking
    # (29 Dec, Troy: "It doesn't really match the steps being taken".) A step used to begin where the loudness first climbed out of the quiet, which on grass is the swish of
    # the boot coming through it: the footfall itself came 70 to 270 ms into the clip, a different time in every clip, and some clips held the next sound as well (a toe, a
    # scuff), sometimes louder than the step. The game starts a clip at the moment the foot lands, so the footfall has to be at its start. Now each clip begins `back`
    # seconds before the footfall (the first moment the sound is half as loud as it gets), holds that one hit and its tail, and is cut before any second hit.
    R = 24000; raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', os.path.join(SRC, name + '.mp3'), '-ac', '1', '-ar', str(R), '-af', f'highpass=f={hp}' + (f',afftdn=nr={dn}' if dn else ''), '-f', 'f32le', '-'], check=True, capture_output=True).stdout
    a = np.frombuffer(raw, np.float32).astype(float); e = np.convolve(loud(a, R), np.hanning(7) / np.hanning(7).sum(), 'same'); floor = np.percentile(e, 20); th = floor + 0.16 * (np.percentile(e, 97) - floor)
    at, i = [], 1
    while i < len(e):
        if e[i] > th >= e[i - 1] and i / 200 + 0.5 < len(a) / R and i / 200 - 0.05 > 0: at.append(i / 200); i += 100   # (no two steps within half a second)
        else: i += 1
    w = int(0.004 * R); fast = np.sqrt(np.convolve(a * a, np.ones(w) / w, 'same'))   # loudness over 4 ms, a value for every sample
    seg, rep = [], []
    for t in at:
        i0, i1 = int((t - 0.03) * R), int((t + 0.42) * R); f = fast[i0:i1]; pk = f.max(); hit = i0 + int(np.argmax(f >= 0.5 * pk))   # the footfall: the first moment at half its loudest
        beg = hit - int(back * R); end = beg + int(long * R)
        g = np.convolve(fast[hit:end], np.ones(int(0.01 * R)) / int(0.01 * R), 'same'); j0 = int(0.04 * R)   # a second hit: the sound drops to under a third and then comes back to over half
        low = np.where(g[j0:] <= 0.3 * g.max())[0]
        if len(low):
            dip = j0 + low[0]; again = np.where(g[dip:] >= 0.5 * g.max())[0]
            if len(again): end = max(hit + dip + int(np.argmin(g[dip:dip + again[0] + 1])) + int(0.015 * R), beg + int(0.1 * R))   # cut in the quiet between the two (and never shorter than a tenth of a second)
        seg.append(a[beg:end].copy()); rep.append((round(t, 2), round((hit / R - t) * 1000), round((end - beg) / R, 2)))
    h = int(0.06 * R); lv = np.array([np.sqrt(np.convolve(g * g, np.ones(h) / h, 'valid').max()) for g in seg])   # how loud a step is: its loudest 60 ms
    pick = sorted(np.argsort(np.abs(np.log(lv / np.median(lv))))[:n]); print(name, 'steps (at, footfall ms after the old start, length):', [rep[i] for i in pick], 'quiet %.4f' % floor)
    out = []
    for i in pick:
        g = seg[i] * (hot / lv[i]); g *= min(1, 0.95 / np.abs(g).max()); out.append(pack(g, R, np.abs(g).max(), 0.004, min(0.08, len(g) / R / 3)))   # every take to the same loudness (what the first cut had), then nothing over the top
    return out


st = {'earth': walk('steps-dirt', 50, 0, 0.008, 0.3, hot=0.21), 'grass': walk('steps-grass', 90, 10, 0.01, 0.32, hot=0.185), 'wood': walk('steps-boards', 40, 6, 0.008, 0.3, hot=0.215)}
json.dump(st, open(os.path.join(ROOT, 'assets', 'steps.json'), 'w')); print({k: (len(v), sum(map(len, v)) // 1000) for k, v in st.items()})
