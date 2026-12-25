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
open(out, 'w', encoding='utf-8').write(head + body)
print('wrote', os.path.normpath(out), len(body), 'characters')
