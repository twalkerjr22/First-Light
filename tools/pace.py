#!/usr/bin/env python3
"""Slow a voice down a little without changing its pitch, and give the man room to breathe between his lines.

    python3 tools/pace.py <recording> <name> <tempo> <pause> [line:extra ...] > new line times

tempo 0.96 is four hundredths slower. pause: seconds added to every gap between two lines of voices.json; line:extra adds more before that line. Writes assets/voices/voice-<name>.mp3
and the new times into voices.json, from the ORIGINAL times (kept there under "lines0"), so it can be run again with other numbers and never on its own output.
"""
import json, os, subprocess, sys, tempfile
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); J = os.path.join(ROOT, 'assets/voices/voices.json')
src, name, tempo, pause = sys.argv[1], sys.argv[2], float(sys.argv[3]), float(sys.argv[4]); extra = {int(a.split(':')[0]): float(a.split(':')[1]) for a in sys.argv[5:]}
d = json.load(open(J)); t = d['tracks'][name]; L = t.get('lines0') or t['lines']; dur0 = t.get('dur0') or t['dur']; t['lines0'], t['dur0'] = L, dur0
cuts = [0] + [(L[i - 1][1] + L[i][0]) / 2 for i in range(1, len(L))] + [dur0]; W = tempfile.mkdtemp(); parts, new, at = [], [], 0.0
for i, line in enumerate(L):
    a, b = cuts[i], cuts[i + 1]; f = f'{W}/{i:02d}.wav'; n = (b - a) / tempo; more = (pause + extra.get(i + 1, 0)) if i + 1 < len(L) else 0
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', f'{a:.4f}', '-t', f'{b - a:.4f}', '-i', src, '-af', f'rubberband=tempo={tempo}:formant=preserved:pitchq=quality,afade=t=in:d=0.012,areverse,afade=t=in:d=0.02,areverse,apad=whole_dur={n + more:.4f},atrim=0:{n + more:.4f}', '-ac', '1', '-ar', '44100', f], check=True)
    new.append([round(at + (line[0] - a) / tempo, 2), round(at + (line[1] - a) / tempo, 2), line[2]]); parts.append(f); at += n + more
open(f'{W}/l.txt', 'w').write(''.join(f"file '{p}'\n" for p in parts)); wav = f'{W}/all.wav'; subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', f'{W}/l.txt', wav], check=True)
subprocess.run([sys.executable, os.path.join(ROOT, 'tools/voice.py'), wav, name], check=True); t['lines'], t['dur'], t['tempo'] = new, round(at, 1), tempo; json.dump(d, open(J, 'w'), ensure_ascii=False, indent=1); print(f'{dur0} s -> {at:.1f} s')
