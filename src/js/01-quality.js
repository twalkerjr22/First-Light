// ---------- quality ----------
const TEST = new URLSearchParams(location.search).has('test');
const TOUCH = matchMedia('(pointer:coarse)').matches;
const PHONE = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
let savedQ = null; try { savedQ = localStorage.getItem('flr-quality'); } catch (e) {}
const LOW = savedQ ? savedQ === 'low' : PHONE;
const SCULPT = true;   // the painted low-poly style is the game's look
$('q').textContent = 'Quality: ' + (LOW ? 'phone' : 'high');
$('q').onclick = () => { try { localStorage.setItem('flr-quality', LOW ? 'high' : 'low'); } catch (e) {} location.reload(); };

