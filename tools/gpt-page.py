#!/usr/bin/env python3
"""Write the soldier as one page, to attach to a prompt for ChatGPT (docs/chatgpt/README.md).

The soldier's drawing is src/js/08-gpt-soldier.js, with the patch on his sleeve in 08-gpt-patch.js. Since 27 Dec it has
been changed by hand many times (the PT kit, the seat, the shoulders, the trouser front), so the page that goes to ChatGPT
is made from the source as it stands, never from an older page: a draft built on an old copy undoes what was approved.

    python3 tools/gpt-page.py [out.html] [--local]

--local reads three.js from ./node_modules (for tests/.root); without it, from the CDN the game uses."""
import os, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
args = [a for a in sys.argv[1:] if not a.startswith('--')]
out = args[0] if args else os.path.join(ROOT, 'dist', 'first-light-soldier.html')
local = '--local' in sys.argv
base = './node_modules/three/' if local else 'https://cdn.jsdelivr.net/npm/three@0.170.0/'
code = ''.join(open(os.path.join(ROOT, 'src', 'js', f)).read() + '\n' for f in ('08-gpt-patch.js', '08-gpt-soldier.js'))
page = '''<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>First Light: the soldier</title>
<style>html,body{margin:0;height:100%;background:#93a3ad;font:14px system-ui,sans-serif}canvas{display:block}
#kits{position:fixed;left:10px;top:10px}#kits button{margin:2px;padding:7px 12px;border:0;border-radius:4px;background:#2c3327;color:#eee}#kits button.on{background:#c9b458;color:#111}
#note{position:fixed;left:10px;bottom:10px;color:#1c2126;max-width:60ch}</style></head>
<body><div id="kits"></div><div id="note">First Light. One soldier, five outfits, drawn in millimetres by gptSoldier(). His head is the game's own and is hung on there, so he has none here. Drag to turn him.</div>
<script type="importmap">{"imports":{"three":"BASEbuild/three.module.js","three/addons/":"BASEexamples/jsm/"}}</script>
<script type="module">
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
const FLAG_MEN = false;   // the 1944 flag on the right sleeve is the game's to switch on
// ---------------------------------------------------------------------------------------------------------------------
// THE SOLDIER. Everything from here to the next line of dashes is the game's own source, unchanged.
// ---------------------------------------------------------------------------------------------------------------------
CODE
// ---------------------------------------------------------------------------------------------------------------------
// The page: a light, a floor, and a button for each outfit. Not part of the game.
// ---------------------------------------------------------------------------------------------------------------------
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); renderer.setPixelRatio(Math.min(2, devicePixelRatio)); document.body.append(renderer.domElement);
const scene = new THREE.Scene(); scene.background = new THREE.Color(0x93a3ad); const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 50); camera.position.set(1.6, 1.25, 4.4);
scene.add(new THREE.HemisphereLight(0xdfe8f0, 0x6b6250, 1.5)); const sun = new THREE.DirectionalLight(0xfff2dd, 2.4); sun.position.set(2.5, 5, 3.5); scene.add(sun);
const floor = new THREE.Mesh(new THREE.CircleGeometry(1.6, 48), new THREE.MeshStandardMaterial({ color: 0x8a8f72, roughness: 1 })); floor.rotation.x = -Math.PI / 2; scene.add(floor);
const soldier = gptSoldier(); scene.add(soldier); window.soldier = soldier;
const orbit = new OrbitControls(camera, renderer.domElement); orbit.target.set(0, 0.95, 0); orbit.update();
const KITS = [['field', 'Field: jump suit'], ['officer', 'Officer in camp'], ['pt', 'PT, trousers'], ['gym', 'PT, trunks'], ['work', 'Working suit']];
function show(kit) { soldier.traverse(m => { if (!m.isMesh) return; const u = m.userData; m.visible = u.kits ? u.kits.includes(kit) : u.kit ? u.kit === kit : true; }); for (const b of document.querySelectorAll('#kits button')) b.classList.toggle('on', b.dataset.kit === kit); }
window.show = show;
for (const [kit, label] of KITS) { const b = document.createElement('button'); b.textContent = label; b.dataset.kit = kit; b.onclick = () => show(kit); document.getElementById('kits').append(b); }
show(new URLSearchParams(location.search).get('kit') || 'work');
function size() { renderer.setSize(innerWidth, innerHeight); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); } addEventListener('resize', size); size();
renderer.setAnimationLoop(() => renderer.render(scene, camera));
</script></body></html>
'''.replace('BASE', base).replace('CODE', code)
os.makedirs(os.path.dirname(out), exist_ok=True)
open(out, 'w').write(page)
print('wrote', out, len(page), 'characters')
