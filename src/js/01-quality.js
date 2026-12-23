// ---------- quality ----------
const TEST = new URLSearchParams(location.search).has('test');
const LOOK = !!window.FL_LOOK || new URLSearchParams(location.search).has('look');   // the look test: the same camp, opened at a few exhibits to compare (see 19-look-test.js)
const TOUCH = matchMedia('(pointer:coarse)').matches;
const PHONE = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
// There is one quality now (Troy, 23 Dec: "the high performance version runs much better than the phone version... just scrap the phone version and just always use the
// high performance version"). Measured on his iPhone that day with the look test's Speed button: phone quality 13 frames a second, high quality 42. Why the lighter
// setting was the slower one was never found. LOW stays in the code as a switch that is always off, so the lighter paths can be read or tried again, but nothing chooses it.
const LOW = false;
const SCULPT = true;   // the painted low-poly style is the game's look
$('q').style.display = 'none';   // the Quality button: nothing left to choose

