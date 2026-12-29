#!/usr/bin/env python3
"""Build First Light from src/ into dist/.

    python3 tools/build.py              dist/claude  the copy hosted on Claude
                                        dist/look    the look test: exhibits to compare before the game changes
                                        dist/app     the installable web app (GitHub Pages, iPhone Home Screen)
    python3 tools/build.py --test DIR   also writes DIR/test.html, with the libraries read from DIR/node_modules

The game is one page. src/page.html is the page itself (markup and the import re, map), src/style.css its styles,
and src/js/*.js the game, joined in file-name order into a single module script. Nothing is transformed: what is
in src/ is what ships.
"""
import re, glob, hashlib, json, os, shutil, subprocess, sys, tempfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ASSETS = ['sky_rgb.png', 'sky_e.png', 'soldier.json']
ICONS = ['icon-180.png', 'icon-192.png', 'icon-512.png']
CDN = [('https://cdn.jsdelivr.net/npm/three@0.170.0/build/', './node_modules/three/build/'),
       ('https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/', './node_modules/three/examples/jsm/'),
       ('https://cdn.jsdelivr.net/npm/@dgreenheck/ez-tree@1.1.0/build/', './node_modules/@dgreenheck/ez-tree/build/')]
APP_HEAD = '''<title>First Light</title>
<meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black"><meta name="apple-mobile-web-app-title" content="First Light">
<meta name="theme-color" content="#0b0c0a"><link rel="apple-touch-icon" href="icon-180.png"><link rel="icon" href="icon-192.png"><link rel="manifest" href="manifest.json">
<script>if ('serviceWorker' in navigator) addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));</script>'''
TITLE = '<title>First Light \u00b7 New look</title>'


def assets_to(d):
    for f in ASSETS:
        shutil.copy(os.path.join(ROOT, 'assets', f), os.path.join(d, f))
    for f in glob.glob(os.path.join(ROOT, 'assets', 'voices', '*.mp3')):
        shutil.copy(f, d)


def read(*p):
    with open(os.path.join(ROOT, *p), encoding='utf-8') as f:
        return f.read()


def write(path, text):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, 'w', encoding='utf-8') as f:
        f.write(text)


def once(text, a, b):
    assert text.count(a) == 1, (text.count(a), a[:60])
    return text.replace(a, b)


def game():
    parts = sorted(glob.glob(os.path.join(ROOT, 'src', 'js', '*.js')))
    js = ''.join(open(p, encoding='utf-8').read() for p in parts)
    # when this build was made, by Troy's clock: the look test shows it, so that a picture he sends says which build it is of
    import datetime, zoneinfo
    js = once(js, '/*{{BUILT}}*/', repr(datetime.datetime.now(zoneinfo.ZoneInfo('America/New_York')).strftime('%-d %b %H:%M')) if '--test' not in sys.argv else "'test'")
    clips = os.path.join(ROOT, 'assets', 'clips.json')   # the recorded movement: packed into the game when the file is here, left out when it is not (it is not in the repository)
    if os.path.exists(clips):
        js = once(js, '/*{{CLIPS}}*/null', open(clips, encoding='utf-8').read())
    steps = os.path.join(ROOT, 'assets', 'steps.json')   # the recorded boots: packed in when the file is here (tools/steps.py makes it); without it the code-made steps play
    if os.path.exists(steps):
        js = once(js, '/*{{STEPS}}*/null', open(steps, encoding='utf-8').read())
    made = os.path.join(ROOT, 'assets', 'sfx.json')   # the made sounds (tools/sfx.py)
    if os.path.exists(made):
        js = once(js, '/*{{SFX}}*/null', open(made, encoding='utf-8').read())
    keys = os.path.join(ROOT, 'assets', 'keys.json')   # the recorded typewriter keys, the same way
    if os.path.exists(keys):
        js = once(js, '/*{{KEYS}}*/null', open(keys, encoding='utf-8').read())
    js = once(js, '/*{{VOICES}}*/null', json.dumps({'tracks': json.load(open(os.path.join(ROOT, 'assets', 'voices', 'voices.json'), encoding='utf-8'))['tracks']}, ensure_ascii=False))   # the men's voices: the words and their times go in the page, the sound lies beside it
    return js, len(parts)


def check(js):
    """Refuse to build a game that does not parse."""
    if not shutil.which('node'):
        return 'not checked (node is not installed)'
    with tempfile.NamedTemporaryFile('w', suffix='.mjs', delete=False, encoding='utf-8') as f:
        f.write(js)
    try:
        r = subprocess.run(['node', '--check', f.name], capture_output=True, text=True)
    finally:
        os.unlink(f.name)
    if r.returncode:
        sys.exit('the game does not parse:\n' + r.stderr)
    return 'syntax ok'


def main():
    js, n = game()
    page = once(once(read('src', 'page.html'), '/*{{STYLE}}*/', read('src', 'style.css')), '/*{{GAME}}*/', js)
    status = check(js)
    dist = os.path.join(ROOT, 'dist')
    # the copy hosted on Claude
    write(os.path.join(dist, 'claude', 'index.html'), page)
    # the installable web app: its own title and icons, a manifest, and a service worker that keeps the files on the device
    app = os.path.join(dist, 'app')
    write(os.path.join(app, 'index.html'), once(page, TITLE, APP_HEAD))
    for f in ICONS + ['manifest.json']:
        shutil.copy(os.path.join(ROOT, 'app', f), os.path.join(app, f))
    for out in ('claude', 'app'):
        assets_to(os.path.join(dist, out))
    version = hashlib.sha1(b''.join(open(os.path.join(app, f), 'rb').read() for f in ASSETS + ['index.html'])).hexdigest()[:10]
    write(os.path.join(app, 'sw.js'), once(read('app', 'sw.js'), '__VERSION__', version))
    # the look test: the same game with the flag set, under its own title
    look = once(page, TITLE, '<title>First Light \u00b7 Look test</title>\n<script>window.FL_LOOK = 1;</script>')
    look = re.sub(r'<meta name="claude:search" content="[^"]*">', '<meta name="claude:search" content="The look test for First Light, an original WWII soldier game in a painted low-poly style. Free roam of a 3D army training camp in 1942 with a running day and night cycle, a clock, and buttons to move time on or jump to the mess and the barracks. Nothing is saved.">', look, count=1)
    write(os.path.join(dist, 'look', 'index.html'), look)
    assets_to(os.path.join(dist, 'look'))
    # the combat arena: the look test opened straight in the arena, as a page of its own (19-arena.js)
    arena = once(look, '<title>First Light \u00b7 Look test</title>\n<script>window.FL_LOOK = 1;</script>', '<title>First Light \u00b7 Combat arena</title>\n<script>window.FL_LOOK = 1; window.FL_ARENA = 1;</script>')
    arena = re.sub(r'<meta name="claude:search" content="[^"]*">', '<meta name="claude:search" content="The combat arena for First Light, an original WWII soldier game in a painted low-poly style. You stand beside a stone corner with a rifle while two squads fight from behind walls and log piles: men come up, aim, fire and get down, and can be hurt or killed. A first-person 3D test field for trying how a firefight feels, with buttons to fight again and change the numbers.">', arena)
    write(os.path.join(dist, 'arena', 'index.html'), arena)
    assets_to(os.path.join(dist, 'arena'))
    if '--test' in sys.argv:
        d = sys.argv[sys.argv.index('--test') + 1]
        t = page
        for a, b in CDN:
            t = once(t, a, b)
        write(os.path.join(d, 'test.html'), t)
        for f in glob.glob(os.path.join(ROOT, 'assets', 'voices', '*.mp3')):
            shutil.copy(f, d)
    print(f'built {n} parts, {len(page):,} characters, {status}; web app cache {version}')


if __name__ == '__main__':
    main()
