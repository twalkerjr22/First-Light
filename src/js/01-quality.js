// ---------- quality ----------
const TEST = new URLSearchParams(location.search).has('test');
const LOOK = !!window.FL_LOOK || new URLSearchParams(location.search).has('look');   // the look test: the same camp, opened at a few exhibits to compare (see 19-look-test.js)
const TOUCH = matchMedia('(pointer:coarse)').matches;
const PHONE = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
let savedQ = null; try { savedQ = localStorage.getItem('flr-quality'); } catch (e) {}
const LOW = savedQ ? savedQ === 'low' : PHONE;
const SCULPT = true;   // the painted low-poly style is the game's look
$('q').textContent = 'Quality: ' + (LOW ? 'phone' : 'high');
$('q').onclick = () => { try { localStorage.setItem('flr-quality', LOW ? 'high' : 'low'); } catch (e) {} location.reload(); };

