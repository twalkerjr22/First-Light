#!/usr/bin/env python3
"""Bring a soldier drafted by ChatGPT into the game's source.

    python3 tools/gpt-import.py path/to/paratrooper.html

Takes the function buildSoldier() out of the page ChatGPT returned and writes it to src/js/08-gpt-soldier.js as gptSoldier(). That function builds the body, uniform, web
gear, boots and helmet as rigid pieces in groups named for the skeleton's bones; the head is ours (08-trial-heads.js) and is not in it. The game fits the pieces to its own
skeleton in buildTrooper (08-soldier-figure.js, "ChatGPT's soldier"). See docs/chatgpt/README.md.
"""
import re, sys, os
src = open(sys.argv[1], encoding='utf-8').read()
a = src.index('export function buildSoldier(){'); b = src.index('\n}\n', a) + 3
body = src[a:b].replace('export function buildSoldier(){', 'function gptSoldier(){', 1)
assert 'return root;' in body and body.count('function gptSoldier') == 1

# The smooth soldier (25 Dec 2026; Troy, of ChatGPT's rounded, smooth-lit draft: "I really LIKE THIS", "I LOVE everything else"). That draft rounds every shape with a few small
# helpers that stand before buildSoldier() in the page (spline, fillet, refine, skinGrid), and it rounds them far more finely than a camp of sixty men can carry: one soldier came to
# about 105,000 triangles without his head. The helpers are brought in with it, and five numbers are turned down here, each by a replacement that must match exactly once, so that a
# later draft which words them differently stops the import and is looked at by hand:
#   a rounded corner gets 2 points (he asked for 5): the smooth light rounds it without more;
#   a WIDE piece (over 200 mm across its first ring: the trunk) gets one point drawn in between each two of his own round its girth (he asked for four or five); every other
#   piece is as many-sided as he drew it (a sleeve, a leg and a boot have twelve sides);
#   the sides of a round rod (32 -> 8), the slices of a rounded box (6 -> 2 on a box over 45 mm, 1 under), the sides of the helmet (96 -> 32) and of a round badge (48 -> 16).
# Measured in the game on 25 Dec, field kit with helmet: 35,572 triangles at 3 points a corner and one in between everywhere; 25,864 with that kept for pieces over 180 mm long
# only; see docs/chatgpt/README.md for what it is now. The faceted soldier is 9,556.
helpers = ''
if 'function skinGrid(' in src:
    h0 = src.index('function spline('); h1 = src.rindex('\n', 0, a)
    helpers = src[src.rindex('\n', 0, src.rindex('//', 0, h0)) + 1:h1] if '//' in src[h0 - 300:h0] else src[h0:h1]
    helpers = helpers[helpers.index('function spline('):]
    def once(text, old, new):
        assert text.count(old) == 1, (text.count(old), old)
        return text.replace(old, new)
    helpers = once(helpers, 'for(let k=0;k<=4;k++){\n      const t=k/4;', 'for(let k=0;k<=1;k++){\n      const t=k;')
    helpers = once(helpers, 'const curve=(pts,n,closed)=>n<0?fillet(pts,-n,closed):spline(pts,n,closed);',
        'let lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];for(const p of rows[0])for(let k=0;k<3;k++){lo[k]=Math.min(lo[k],p[k]);hi[k]=Math.max(hi[k],p[k])}\n'
        '  const gpt_BIG=Math.max(hi[0]-lo[0],hi[1]-lo[1],hi[2]-lo[2])>200?2:1;\n'
        '  const curve=(pts,n,closed)=>n<0?fillet(pts,-n,closed):spline(pts,n>1?gpt_BIG:n,closed);')
    # Each end of a piece is closed by a cap that lay exactly in the ring where the next piece begins. Seen from behind in shade, the caps showed there as bright dashed lines
    # across the back and at the elbows. Each cap is drawn a little smaller and set 2 mm inside its piece, where nothing can meet it.
    helpers = once(helpers, '    const offset=pts.length;\n    pts.push(...pts.slice(start,start+n));',
        '    const offset=pts.length, ring=pts.slice(start,start+n), next=pts.slice(start?start-n:n,(start?start-n:n)+n), mid=r=>r[0].map((_,k)=>r.reduce((s,p)=>s+p[k],0)/n),\n'
        '      c=mid(ring), o=mid(next), len=Math.hypot(...c.map((v,k)=>o[k]-v))||1, deep=Math.min(2,len*.3);\n'
        '    pts.push(...ring.map(p=>p.map((v,k)=>v+(c[k]-v)*.03+(o[k]-c[k])/len*deep)));')
    for name in ('spline', 'fillet', 'refine', 'skinGrid', 'transpose'):
        assert len(re.findall(r'\b' + name + r'\b', helpers)) >= 1, name
        helpers = re.sub(r'\b' + name + r'\b', 'gpt_' + name, helpers); body = re.sub(r'(?<![.\w])' + name + r'(?=\()', 'gpt_' + name, body)
    body = once(body, 'new THREE.CylinderGeometry(r,r,d.length(),32)', 'new THREE.CylinderGeometry(r,r,d.length(),8)')
    body = once(body, 'new THREE.BoxGeometry(w,h,d,6,6,6)', 'new THREE.BoxGeometry(w,h,d,...(Math.max(w,h,d)>45?[2,2,2]:[1,1,1]))')
    body = once(body, 'shell=circle(96)', 'shell=circle(32)')
    body = once(body, 'new THREE.CylinderGeometry(18,18,4,48)', 'new THREE.CylinderGeometry(18,18,4,16)')
    helpers = '// (his helpers for rounding a shape, brought in with him and renamed so that they cannot meet a name of ours)\n' + helpers + '\n'
# his named colours, so the game can tell cloth from web gear whatever shades the next draft uses
names = dict(re.findall(r'\b([a-z]+)=(0x[0-9a-fA-F]{6})\b', body[:body.index('function joint')]))
for k in ('cotton', 'fold', 'seam', 'web', 'edge', 'canvas'): assert k in names, k
body += 'gptSoldier.palette = { ' + ', '.join(f'{k}: {v}' for k, v in names.items()) + ' };\n'
head = '''// ---- ChatGPT's soldier: body, uniform, web gear, boots and helmet ----
// Drafted by ChatGPT from our prompts (docs/chatgpt) and brought in by tools/gpt-import.py: do not edit by hand, bring in a new draft instead, or the next import undoes it.
// (Troy, 24 Dec 2026: "doing the characters via ChatGPT is a winner"; "I like our heads"; "Everything [else] I like ChatGPT's, including the helmet".)
// It is drawn in millimetres, standing with the arms at the sides, as rigid pieces in groups named for our skeleton's bones. The head is ours and is hung on afterwards.
'''
out = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'src', 'js', '08-gpt-soldier.js')
open(out, 'w', encoding='utf-8').write(head + helpers + body)
print('wrote', os.path.normpath(out), len(body), 'characters')
