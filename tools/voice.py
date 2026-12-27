#!/usr/bin/env python3
"""Turn a recording from ElevenLabs into a voice file the game can play.

    python3 tools/voice.py <recording.mp3> <name>      writes assets/voices/voice-<name>.mp3

Every voice comes out at the same loudness, one channel, small enough to fetch when it is wanted. What is said in it, by whom, and when each line begins and ends
is written by hand in assets/voices/voices.json (find the pauses with --pauses). Which ElevenLabs voice belongs to which man is in there too, under "cast".
"""
import json, os, re, subprocess, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LOUD, PEAK = -16, -1.5


def main():
    src, name = sys.argv[1], sys.argv[2]
    if name == '--pauses':
        r = subprocess.run(['ffmpeg', '-hide_banner', '-i', src, '-af', 'silencedetect=noise=-36dB:d=0.25', '-f', 'null', '-'], capture_output=True, text=True).stderr
        for a, b in zip(re.findall(r'silence_start: ([\d.]+)', r), re.findall(r'silence_end: ([\d.]+)', r)):
            print(a, b)
        return
    r = subprocess.run(['ffmpeg', '-hide_banner', '-i', src, '-af', f'loudnorm=I={LOUD}:TP={PEAK}:LRA=11:print_format=json', '-f', 'null', '-'], capture_output=True, text=True).stderr
    m = json.loads(r[r.rindex('{'):r.rindex('}') + 1])   # measured first, then set in one even step, so the quiet and loud parts of the acting keep their distance; only the very tips are held back
    gain = LOUD - float(m['input_i'])
    out = os.path.join(ROOT, 'assets', 'voices', f'voice-{name}.mp3')
    os.makedirs(os.path.dirname(out), exist_ok=True)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', src, '-af', f'volume={gain:.2f}dB,alimiter=limit={10 ** (PEAK / 20):.3f}:attack=4:release=80:level=false', '-ac', '1', '-ar', '32000', '-b:a', '56k', out], check=True)
    print(f"{os.path.relpath(out, ROOT)}  {os.path.getsize(out):,} bytes, turned {gain:+.1f} dB from {m['input_i']} LUFS")


if __name__ == '__main__':
    main()
