#!/usr/bin/env python3
"""Make assets/steps.json, the recorded footsteps the build packs into the game.

    python3 -I tools/steps.py grass=/path/a.ogg,/path/b.ogg wood=/path/c.ogg earth=/path/d.ogg

Each surface (grass, earth, wood) gets a list of sound files, any format ffmpeg reads. Every file is made
mono at 24 kHz, the silence before the step is cut, it is cut off at half a second with a short fade, and
it is brought to the same peak level. The result is small WAV data as base64: WAV has no encoder delay, so
a step sounds the moment the boot lands, and every browser reads it.

Only sounds whose licence allows use in a game that is sold belong here. Note the source and licence of
each set in assets/steps.SOURCES.md when this is run.
"""
import array, base64, json, os, subprocess, sys, tempfile, wave

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RATE, MAX_S, FADE_S, PEAK = 24000, 0.6, 0.06, 0.8


def samples(path):
    with tempfile.TemporaryDirectory() as d:
        raw = os.path.join(d, 'a.wav')
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', path, '-ac', '1', '-ar', str(RATE),
                        '-af', 'silenceremove=start_periods=1:start_threshold=-46dB', '-t', str(MAX_S),
                        '-c:a', 'pcm_s16le', raw], check=True)
        with wave.open(raw, 'rb') as w:
            a = array.array('h', w.readframes(w.getnframes()))
    if not a:
        sys.exit(f'nothing but silence in {path}')
    return a


def take(spec):
    """One step -> WAV bytes (mono, 16-bit, RATE), trimmed, faded and levelled.
    spec is a file, or two laid over each other as  a.ogg+b.ogg@0.5  (the second at half the level of the first)."""
    path, _, over = spec.partition('+')
    a = [float(v) for v in samples(path)]
    if over:
        over, _, lvl = over.partition('@')
        b, k1 = samples(over), max(1.0, max(abs(v) for v in a))
        k2 = float(lvl or 1) * k1 / max(1, max(abs(v) for v in b))
        a += [0.0] * (len(b) - len(a))
        for i, v in enumerate(b):
            a[i] += v * k2
    n, fade = len(a), int(FADE_S * RATE)
    k = PEAK * 32767 / max(1, max(abs(v) for v in a))
    for i in range(n):
        f = min(1.0, (n - 1 - i) / fade) if fade else 1.0
        a[i] = int(max(-32767, min(32767, a[i] * k * f)))
    a = array.array('h', a)
    out = os.path.join(tempfile.gettempdir(), f'step-{os.getpid()}.wav')
    with wave.open(out, 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(RATE); w.writeframes(a.tobytes())
    data = open(out, 'rb').read()
    os.unlink(out)
    return data, n / RATE


def main():
    sets = {}
    for arg in sys.argv[1:]:
        kind, _, files = arg.partition('=')
        if kind not in ('grass', 'earth', 'wood') or not files:
            sys.exit(__doc__)
        sets[kind] = [f for f in files.split(',') if f]
    if not sets:
        sys.exit(__doc__)
    out, total = {}, 0
    for kind, files in sets.items():
        out[kind] = []
        for f in files:
            data, secs = take(f)
            out[kind].append(base64.b64encode(data).decode('ascii'))
            total += len(data)
            print(f'{kind:6} {"+".join(os.path.basename(x) for x in f.split("+")):58} {secs:.2f} s  {len(data):,} bytes')
    dest = os.path.join(ROOT, 'assets', 'steps.json')
    with open(dest, 'w', encoding='utf-8') as fh:
        json.dump(out, fh, separators=(',', ':'))
    print(f'wrote {dest}: {sum(len(v) for v in out.values())} steps, {total:,} bytes of sound, {os.path.getsize(dest):,} bytes in the page')


if __name__ == '__main__':
    main()
