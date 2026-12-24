#!/usr/bin/env python3
"""Write a scratch copy of src/js/08-trial-heads.js in which head 7 is repeated with one number changed at a time, for the picture
docs/faces/ranges.jpg (what each number does at the two ends of its range). Nothing in src/ is touched.
    python3 docs/faces/tools/ranges.py > tests/.out/ranges.js          (from the top of the repository; prints the list of variants on stderr)
then  docs/faces/tools/bench.sh out.png '?src=/tests/.out/ranges.js&heads=0,1,2...'
The scratch copy differs from the real file in three ways, all so that only the named number changes between two heads: every per-head
list is read from the table V below, the brow tilt is a number in V instead of i % 3 - 1, and the small waves in the hair use head 7's."""
import subprocess, sys, json, os
root = os.path.abspath(os.path.join(os.path.dirname(__file__), '../../..'))
s = subprocess.run(['git', '-C', root, 'show', 'HEAD:src/js/08-trial-heads.js'], capture_output=True, text=True, check=True).stdout   # the approved file, whatever is being tried in the working copy
BASE = dict(skin='c79f85', hair='422c23', jaw=0.77, nose=1, fringe=[2.68, 2.55, 2.65, 2.79, 2.62], stache=False, W=82, chin=27, thick=12, mouth=36, height=37, lock=20, tilt=0, side=True)   # head 7 as it is
VARIANTS = [('head 7 as it is', {}),
  ('W 78', dict(W=78)), ('W 88', dict(W=88)), ('jaw 0.68', dict(jaw=0.68)), ('jaw 0.86', dict(jaw=0.86)), ('chin 22', dict(chin=22)), ('chin 32', dict(chin=32)), ('nose 0.91', dict(nose=0.91)), ('nose 1.09', dict(nose=1.09)),
  ('brow 9', dict(thick=9)), ('brow 13', dict(thick=13)), ('tilt -1 (i % 3 = 0)', dict(tilt=-1)), ('tilt +1 (i % 3 = 2)', dict(tilt=1)), ('mouth 32', dict(mouth=32)), ('mouth 39', dict(mouth=39)), ('no moustache', {}), ('moustache', dict(stache=True)),
  ('hair height 47', dict(height=47)), ('hair height 35', dict(height=35)), ('lock 13', dict(lock=13)), ('lock 20', dict(lock=20)), ('fringe all 2.55', dict(fringe=[2.55] * 5)), ('fringe all 2.82', dict(fringe=[2.82] * 5)),
  ('OUTSIDE: W 70, jaw 0.55, chin 14', dict(W=70, jaw=0.55, chin=14)), ('OUTSIDE: W 98, jaw 1.0, chin 42', dict(W=98, jaw=1.0, chin=42)), ('OUTSIDE: nose 1.4, mouth 48', dict(nose=1.4, mouth=48))]
V = [dict(BASE, **d) for _, d in VARIANTS]
def rep(a, b):
    global s
    assert s.count(a) == 1, (a, s.count(a)); s = s.replace(a, b)
a, b = s.index('const TRIAL_HEADS = ['), s.index('const TRIAL = ')
s = s[:a] + 'const V = ' + json.dumps(V) + ';\nconst TRIAL_HEADS = V.map(v => [v.skin, v.hair, 1, v.jaw, v.nose, v.fringe, v.stache]);\n' + s[b:]
for lst, key in (('[80, 88, 83, 78, 85, 83, 79, 82]', 'W'), ('[24, 32, 27, 22, 30, 26, 25, 27]', 'chin'), ('[10, 13, 11, 9, 11, 11, 10, 12]', 'thick'), ('[36, 39, 34, 32, 35, 37, 33, 36]', 'mouth'), ('[37, 35, 36, 40, 47, 35, 37, 37]', 'height'), ('[20, 17, 18, 16, 13, 17, 17, 20]', 'lock')):
    rep(lst + '[i]', 'V[i].' + key)
rep('(i % 3 - 1)', 'V[i].tilt'); rep('Math.sin(i) * t * 6', 'Math.sin(7) * t * 6'); rep('Math.sin(k * 3 + i)', 'Math.sin(k * 3 + 7)'); rep('Math.sin(k + j + i)', 'Math.sin(k + j + 7)')
rep('lock(styles[i].map(', 'lock(styles[7].map('); rep('if (![1, 2, 4].includes(i))', 'if (V[i].side)')
sys.stdout.write(s)
for k, (name, _) in enumerate(VARIANTS): print(k, name, file=sys.stderr)
