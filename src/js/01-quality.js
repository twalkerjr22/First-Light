// ---------- quality ----------
const TEST = new URLSearchParams(location.search).has('test');
const LOOK = !!window.FL_LOOK || new URLSearchParams(location.search).has('look');   // the look test: the same camp, opened at a few exhibits to compare (see 19-look-test.js)
const TOUCH = matchMedia('(pointer:coarse)').matches;
const PHONE = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
// There is one quality now (Troy, 23 Dec: "the high performance version runs much better than the phone version... just scrap the phone version and just always use the
// high performance version"). His iPhone that day, with the look test's Speed button: phone quality 13 frames a second, high quality 42. NOT a clean comparison: the
// high-quality run itself slid from 42 to 14 while it ran (a warm phone, a video playing in a corner), so the 13 may have been the phone and not the setting.
// LOW stays in the code as a switch that is always off, so the lighter paths can be read or tried again, but nothing chooses it.
const LOW = false;
const SCULPT = true;   // the painted low-poly style is the game's look
$('q').style.display = 'none';   // the Quality button: nothing left to choose


// The look being tried beside the painted one (24 Dec; Troy, of a picture of a low-poly Army camp: "Could we make our game have this type of look?", then "yes on the restyle a corner first and with the button before and after"). 1: flat colour on faceted shapes, with no painted grain, turf or grit. The look test's Look button sets it; the game leaves it at 0.
const LOOKFLAT = { value: 0 };
