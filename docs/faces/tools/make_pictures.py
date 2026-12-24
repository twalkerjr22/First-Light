#!/usr/bin/env python3
"""Crop, label and assemble the pictures in docs/faces/ from raw screenshots (OpenCV).
    python3 docs/faces/tools/make_pictures.py [raw folder, default tests/.out/facedoc]
The raw screenshots are not kept in the repository. docs/faces.md ("How the pictures were made") lists the commands that make each one."""
import cv2, numpy as np, math, os, sys
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '../../..'))
RAW = os.path.abspath(sys.argv[1]) if len(sys.argv) > 1 else os.path.join(ROOT, 'tests/.out/facedoc')
OUT = os.path.join(ROOT, 'docs/faces')
BG, INK, RED = (218, 229, 233), (40, 36, 32), (40, 40, 190)   # the bench's paper colour (blue, green, red), ink, warning red
FONT = cv2.FONT_HERSHEY_SIMPLEX

def raw(name):
    im = cv2.imread(os.path.join(RAW, name)); assert im is not None, name; return im
def save(name, im, q=88):
    p = os.path.join(OUT, name); cv2.imwrite(p, im, [cv2.IMWRITE_JPEG_QUALITY, q]); kb = os.path.getsize(p) / 1024
    while kb > 395 and q > 60: q -= 4; cv2.imwrite(p, im, [cv2.IMWRITE_JPEG_QUALITY, q]); kb = os.path.getsize(p) / 1024
    print('%-34s %4d x %-4d %4.0f KB  quality %d' % (name, im.shape[1], im.shape[0], kb, q))
def text(im, s, x, y, scale=0.55, color=INK, thick=1, align='l', halo=None):
    (w, h), _ = cv2.getTextSize(s, FONT, scale, thick); x = int(x - (w if align == 'r' else w / 2 if align == 'c' else 0))
    if halo is not None: cv2.putText(im, s, (x, int(y)), FONT, scale, halo, thick + 3, cv2.LINE_AA)
    cv2.putText(im, s, (x, int(y)), FONT, scale, color, thick, cv2.LINE_AA); return w
def band(w, h, color=BG): return np.full((h, w, 3), color, np.uint8)
def caption(im, lines, scale=0.55, pad=10, color=BG):   # a strip of text under a picture
    lh = int(34 * scale / 0.55 * 0.72) + 4; b = band(im.shape[1], pad * 2 + lh * len(lines), color)
    for k, s in enumerate(lines): text(b, s, im.shape[1] / 2, pad + lh * (k + 1) - 6, scale, align='c')
    return np.vstack([im, b])
def title(im, s, scale=0.62):
    b = band(im.shape[1], 40); text(b, s, 14, 27, scale, thick=2); return np.vstack([b, im])
def fit(im, h):   # pad or cut a picture to a height
    return im[:h] if im.shape[0] >= h else np.vstack([im, band(im.shape[1], h - im.shape[0])])
def shrink(im, f): return cv2.resize(im, None, fx=f, fy=f, interpolation=cv2.INTER_AREA)

# ---- the bench: where a point of a head falls in a bench picture ----
CW, CH = 300, 330
def cell(im, col, row, px): return im[round(row * CH * px):round((row + 1) * CH * px), round(col * CW * px):round((col + 1) * CW * px)].copy()
def at(x, y, z, deg, px):   # a point of the head (its own measure: y runs downward, eyes at 148) seen in a cell turned so many degrees
    a = math.radians(deg); return ((CW / 2 + x * math.cos(a) + z * math.sin(a)) * px, (CH / 2 + y - 175) * px)
MARGIN = 60   # blank paper added either side of a bench cell, for the words
def labels(im, deg, px, items, scale=0.56):   # items: (text, point of the head, where the text goes in the widened cell, 'l' or 'r')
    im = np.hstack([band(MARGIN, im.shape[0]), im, band(MARGIN, im.shape[0])])
    for s, p, (tx, ty), al in items:
        x, y = at(*p, deg, px); x += MARGIN; lines = s.split('\n'); w = max(cv2.getTextSize(t, FONT, scale, 1)[0][0] for t in lines); ex = tx + (w + 5 if al == 'l' else -w - 5)
        cv2.line(im, (int(ex), int(ty - 5 + (len(lines) - 1) * 9)), (int(x), int(y)), INK, 1, cv2.LINE_AA); cv2.circle(im, (int(x), int(y)), 3, INK, -1, cv2.LINE_AA)
        for k, part in enumerate(lines): text(im, part, tx, ty + k * 19, scale, align=al)
    return im

def features():   # head 3 from the front, three-quarter, the side and behind, every feature named; then the same head as under a helmet, and two mouths close up
    px = 1.6; b = raw('b_feat.png'); w = round(CW * px) + 2 * MARGIN; L, R = 8, w - 8
    front = labels(cell(b, 0, 0, px), 0, px, [
        ('locks', (-30, 76, 99), (L, 60), 'l'), ('brow ridge', (-45, 129, 100), (L, 150), 'l'), ('eye block', (-40, 148, 90), (L, 215), 'l'), ('ear', (-80, 165, 14), (L, 290), 'l'), ('square jaw', (-52, 262, 80), (L, 420), 'l'),
        ('hair cap', (30, 47, 50), (R, 40), 'r'), ('side lock', (74, 95, 62), (R, 110), 'r'), ('nose wedge', (6, 185, 112), (R, 290), 'r'), ('lips', (18, 233, 96), (R, 380), 'r'), ('flat chin', (10, 291, 66), (R, 470), 'r'), ('neck', (40, 318, 40), (R, 515), 'r')])
    quarter = labels(cell(b, 0, 1, px), 35, px, [
        ('locks swept', (0, 74, 104), (R, 36), 'r'), ('brow ridge\nstands out', (56, 128, 97), (R, 120), 'r'), ('eye block\nin its socket', (40, 149, 90), (R, 215), 'r'), ('nose: flat front,\nsloped sides', (11, 190, 110), (R, 320), 'r'), ('upper lip\nmouth line\nlower lip', (20, 232, 96), (R, 420), 'r'),
        ('hair cap', (-60, 60, -20), (L, 40), 'l'), ('one skin colour:\nlight does\nthe shading', (-50, 215, 70), (L, 400), 'l')])
    side = labels(cell(b, 0, 2, px), 90, px, [
        ('hair cap', (0, 50, -40), (L, 40), 'l'), ('hairline\nover the ear', (0, 142, -10), (L, 120), 'l'), ('nape', (0, 215, -100), (L, 400), 'l'),
        ('locks', (0, 70, 95), (R, 36), 'r'), ('brow', (0, 130, 100), (R, 150), 'r'), ('eye', (0, 148, 88), (R, 215), 'r'), ('nose', (0, 203, 122), (R, 345), 'r'), ('mouth', (0, 232, 96), (R, 410), 'r'), ('jaw line', (0, 270, 40), (R, 500), 'r')])
    behind = labels(cell(b, 0, 3, px), 180, px, [
        ('hair cap at its\nfull depth: no\nskull shows', (20, 120, -105), (L, 40), 'l'), ('ear', (78, 165, 14), (L, 290), 'l'), ('hairline\nat the nape', (0, 222, -105), (R, 410), 'r'), ('neck', (0, 300, -60), (R, 500), 'r')])
    grid = np.vstack([np.hstack([caption(front, ['front']), caption(quarter, ['three-quarter'])]), np.hstack([caption(side, ['side']), caption(behind, ['behind'])])])
    save('features-labelled.jpg', title(grid, 'Head 3 on the bench (soft light). Every feature is its own closed shape; nothing is painted.'))
    h = raw('b_feat_hat.png')
    hf = labels(cell(h, 0, 0, px), 0, px, [('hairline: the five\nfringe heights', (0, 83, 92), (R, 40), 'r'), ('temple', (-62, 122, 60), (L, 150), 'l'), ('cap only:\nno locks', (-30, 50, 40), (L, 30), 'l')])
    hq = labels(cell(h, 0, 1, px), 35, px, [('hairline', (30, 84, 88), (R, 60), 'r'), ('sideburn', (-80, 152, 25), (L, 300), 'l')])
    m = raw('b_mouth.png'); P = 4.0
    def mouth(col, items):
        x, y = at(0, 226, 96, 0, P); x0, y0 = int(col * CW * P + x - w / 2), int(y - 130); c = m[y0:y0 + 250, x0:x0 + w].copy()
        for s, (hx, hy), (tx, ty), al in items:
            ax, ay = at(hx, hy, 96, 0, P); ax += col * CW * P - x0; ay -= y0; tw = cv2.getTextSize(s, FONT, 0.56, 1)[0][0]; ex = tx + (tw + 5 if al == 'l' else -tw - 5)
            cv2.line(c, (int(ex), int(ty - 5)), (int(ax), int(ay)), INK, 1, cv2.LINE_AA); cv2.circle(c, (int(ax), int(ay)), 3, INK, -1, cv2.LINE_AA); text(c, s, tx, ty, 0.56, align=al)
        return c
    m3 = mouth(0, [('upper lip', (12, 228.8), (R, 40), 'r'), ('mouth line', (22, 231.6), (R, 140), 'r'), ('lower lip', (10, 236), (R, 232), 'r'), ('nose', (-8, 208), (L, 40), 'l')])
    m0 = mouth(1, [('moustache: one block, wider than the mouth', (24, 224), (R, 28), 'r'), ('upper lip (its top is under the moustache)', (-14, 230.3), (L, 236), 'l'), ('lower lip', (10, 236), (R, 236), 'r')])
    grid = np.vstack([np.hstack([caption(hf, ['head 3 as under a helmet: front']), caption(hq, ['head 3 as under a helmet: three-quarter'])]), np.hstack([caption(m3, ['head 3: the mouth, enlarged']), caption(m0, ['head 0: the mouth under a moustache, enlarged'])])])
    save('features-helmet-and-mouth.jpg', title(grid, 'The hair with the locks left off (as it is under a helmet), and the mouth close up (bench).'))

def eight_bench():   # all eight from four sides
    b = raw('b_all.png'); rows = []
    for r, name in enumerate(('front', 'three-quarter', 'side', 'behind')): rows.append(b[r * CH:(r + 1) * CH])
    im = np.vstack(rows); num = band(im.shape[1], 40)
    for i in range(8): text(num, 'head %d' % i, (i + 0.5) * CW, 27, 0.7, thick=2, align='c')
    save('approved-eight-bench.jpg', shrink(title(np.vstack([num, im]), 'The eight approved heads on the bench: front, three-quarter, side, behind (soft light; not the game\'s light)', 0.8), 0.75))

def ranges():   # one number changed at a time on head 7
    px = 0.7; b = raw('b_ranges.png'); h = raw('b_ranges_hat.png'); w, hh = round(CW * px), round(CH * px)
    two = lambda src, col: np.vstack([cell(src, col, 0, px), cell(src, col, 1, px)])[:, 18:w - 18]
    def pair(name, what, lo, hi, a, bb, src=b, warn=False):
        im = np.hstack([two(src, a), two(src, bb)]); im = caption(im, [lo + '      |      ' + hi], 0.5); t = band(im.shape[1], 54, (205, 215, 240) if warn else BG)
        text(t, name, im.shape[1] / 2, 22, 0.58, RED if warn else INK, 2, 'c'); text(t, what, im.shape[1] / 2, 44, 0.42, align='c'); im = np.vstack([t, im]); cv2.rectangle(im, (0, 0), (im.shape[1] - 1, im.shape[0] - 1), (150, 160, 165), 1); return im
    P = [pair('W  head half-width', 'narrow face | broad face', '78', '88', 1, 2), pair('jaw', 'jaw tapers to the chin | square jaw', '0.68', '0.86', 3, 4), pair('chin', 'narrow chin | wide flat chin', '22', '32', 5, 6), pair('nose  (its width only)', 'narrower nose | wider nose', '0.91', '1.09', 7, 8),
         pair('thick  brow thickness', 'light brow | heavy brow', '9', '13', 9, 10), pair('brow tilt  (from i % 3)', 'outer ends up | outer ends down', 'i % 3 = 0', 'i % 3 = 2', 11, 12), pair('mouth', 'narrow mouth | wide mouth', '32', '39', 13, 14), pair('moustache', 'most men | some men', 'none', 'true', 15, 16),
         pair('height  top of the hair', 'flat hair (skull shows behind) | tall hair', '47', '35', 17, 18), pair('lock thickness', 'thin locks | thick locks', '13', '20', 19, 20), pair('fringe  (shown without locks)', 'low hairline | high hairline', 'all 2.55', 'all 2.82', 1, 2, h),
         pair('OUTSIDE THE FAMILY: do not', 'left the family: long and pointed | too wide', 'W 70 jaw 0.55 chin 14', 'W 98 jaw 1.0 chin 42', 23, 24, warn=True)]
    cw = max(p.shape[1] for p in P); rows = [np.hstack(P[k:k + 6]) for k in (0, 6)]
    save('ranges.jpg', title(np.vstack(rows), 'One number changed at a time on head 7 (bench). Left of each pair: one end of the range the eight heads use. Right: the other end.', 0.62))

def skull():   # head 4 from behind: the skull through the hair
    b = raw('b_h4.png'); px = 2.0; c = cell(b, 0, 0, px)[20:520, 60:540]
    for (x, y, z) in ((46, 126, -91), (0, 126, -105), (42, 98, -78)):
        ax, ay = at(x, y, z, 180, px); cv2.circle(c, (int(ax - 60), int(ay - 20)), 16, RED, 2, cv2.LINE_AA)
    c = caption(c, ['bench, from behind: three points of skull', 'come through the hair (ringed)'], 0.5)
    g = raw('nine_m4_bare_back.png')[110:610, 210:690]; g = caption(g, ['the same head in the game at noon,', 'bare-headed, from behind'], 0.5)
    save('skull-through-hair-head4.jpg', title(np.hstack([c, g]), 'Head 4, hair height 47: the flattest hair of the eight lets the skull show'))

def numbered(ims, names, scale=0.7):   # pictures side by side with a name under each
    return np.hstack([caption(im, [n], scale) for im, n in zip(ims, names)])
def approved_eight():   # the eight in the game at noon, bare-headed and under the helmet, as tests/run.sh fig <name> bare faces and fig <name> heads faces photograph them
    face = lambda state, k: shrink(raw('std_%s_face%d.png' % (state, k))[130:630, 250:650], 0.6)   # face 8 is head 0 again, on a man who stands straighter than Sgt. Whitlock (face 0)
    order = [8, 1, 2, 3, 4, 5, 6, 7]; names = ['head %d' % i for i in range(8)]
    im = np.vstack([numbered([face('bare', k) for k in order], names), numbered([face('helmet', k) for k in order], names)])
    save('approved-eight.jpg', title(im, 'The eight approved heads in the game at noon, each man looking at you: helmets off, and helmets on (the M1 helmet)', 0.7))
def rows():   # the look test's row of five (heads 0 to 4) from the front, the side and behind
    for state, name in (('bare', 'bare-headed'), ('helmet', 'under helmets')):
        im = np.hstack([caption(shrink(raw('nine_row_%s_%s.png' % (state, v))[60:700], 0.7), [v]) for v in ('front', 'side', 'back')])
        save('row-of-five-%s.jpg' % state, title(im, 'The look test\'s row of five, %s, at noon: heads 0 to 4 from the left as you face them' % name, 0.65))
def tries():   # the ninth head on the bench: the two tries that were put right, and the numbers kept
    a, b, c = raw('b_tries.png'), raw('b_second.png'), raw('b_final.png')[:2 * CH]
    caps = [['first try: tan skin, light brown hair.', 'Hair and skin too close:', 'he reads as one colour.'], ['second try: fair skin, near-black hair.', 'Reads well, but the fringe dips lower in the', 'middle than any approved head (out of range).'], ['kept: the same colours,', 'the fringe pulled up inside the range.', '']]
    im = np.hstack([caption(x, c, 0.5) for x, c in zip((a, b, c), caps)])
    save('ninth-head-tries.jpg', title(im, 'The ninth head on the bench: two tries and the numbers kept (front and three-quarter)', 0.6))
# In the turnaround run at 5bcac5c with nine heads, a man at place k of the platoon wore head (k + 4) % 9 while the helmets were on (the look test's
# starting state) and head k % 9 once they had been taken off (see docs/faces.md, section 11). So the same head is on different men in the two rows.
BARE_MAN = {0: 9, 1: 1, 2: 2, 3: 3, 4: 4, 5: 5, 6: 6, 7: 7, 8: 8}     # head -> the man who wears it bare-headed
HELMET_MAN = {0: 5, 1: 6, 2: 7, 3: 8, 4: 9, 5: 1, 6: 2, 7: 3, 8: 4}   # head -> the man who wears it under the helmet
VIEWS = ('face', 'front', 'quarter', 'side', 'back'); VIEW_NAMES = ['looking at you', 'front, at ease', 'three-quarter', 'side', 'behind']
def all_round(man, state): return numbered([shrink(raw('nine_m%d_%s_%s.png' % (man, state, v))[60:700, 130:770], 0.5) for v in VIEWS], VIEW_NAMES, 0.55)
def ninth():   # the ninth head in the game: all round, and beside the eight
    save('ninth-head-game.jpg', title(np.vstack([all_round(BARE_MAN[8], 'bare'), all_round(HELMET_MAN[8], 'helmet')]), 'The ninth head (example only) in the game at noon: helmets off (top), helmets on (bottom)', 0.65))
    face = lambda state, k: shrink(raw('nine_m%d_%s_face.png' % (k, state))[130:630, 250:650], 0.53); names = ['head %d' % i for i in range(8)] + ['head 8: the example']
    im = np.vstack([numbered([face('bare', BARE_MAN[h]) for h in range(9)], names, 0.55), numbered([face('helmet', HELMET_MAN[h]) for h in range(9)], names, 0.55)])
    save('ninth-beside-eight.jpg', title(im, 'The eight approved heads and the ninth (example only, far right), each man called out to the same spot at noon and looking at you', 0.65))
def profiles():   # approved heads in the game from all round, for the checklist
    save('game-all-round.jpg', title(np.vstack([all_round(BARE_MAN[4], 'bare'), all_round(HELMET_MAN[3], 'helmet')]), 'Approved heads in the game at noon from all round: head 4 with the helmet off (top), head 3 with the helmet on (bottom)', 0.65))

if __name__ == '__main__':
    which = sys.argv[2:] or ['features', 'eight_bench', 'ranges', 'skull', 'approved_eight', 'rows', 'tries', 'ninth', 'profiles']
    for f in which: globals()[f]()
