// ---------- quality ----------
const TEST = new URLSearchParams(location.search).has('test');
const LOOK = !!window.FL_LOOK || new URLSearchParams(location.search).has('look');   // the look test: the same camp, opened at a few exhibits to compare (see 19-look-test.js)
// The smooth soldier (25 Dec 2026; Troy, of ChatGPT's rounded, smooth-lit draft with our own heads on it: "I really LIKE THIS", "I like these eyes", "And I LOVE everything else").
// The same soldier, uniform and heads, rounded off and lit smooth where the approved one is cut and lit in flat faces. On in the look test, where he judges it beside the faceted
// men (`?faceted` there, or the Men button, gives those).
// **The game's men are the smooth ones (Troy, 26 Dec, 11:51, asked whether to switch the game: "Yes. I think it looks much better. Even the uniforms. All of it looks much
// better. It also matches the overall aesthetic of the game better too").** `?faceted` gives the faceted men anywhere; their code and their frozen soldier stay until he says to drop them.
const SMOOTH_MEN = (() => { const q = new URLSearchParams(location.search); let kept = ''; try { kept = sessionStorage.getItem('fl_men') || ''; } catch (e) {}   // (the look test's Men button keeps its choice here and loads the page again: the two soldiers are two builds of every man, not a switch that can be thrown while the camp runs)
  return !q.has('faceted') && !(LOOK && kept === 'faceted'); })();
const FLAG_MEN = (() => { let kept = ''; try { kept = sessionStorage.getItem('fl_flag') || ''; } catch (e) {} return LOOK && (new URLSearchParams(location.search).has('flag') || kept === 'on'); })();   // the look test's Flag button: every man built with the 1944 flag on his right sleeve, to look at. Never in the game itself: it was worn for a combat jump (08-gpt-patch.js)
const BUILT = /*{{BUILT}}*/ + '';   // when this build was made, by Troy's clock (tools/build.py writes it in): the look test shows it beside the frame rate
const TOUCH = matchMedia('(pointer:coarse)').matches;
const PHONE = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
// There is one quality now (Troy, 23 Dec: "the high performance version runs much better than the phone version... just scrap the phone version and just always use the
// high performance version"). His iPhone that day, with the look test's Speed button: phone quality 13 frames a second, high quality 42. NOT a clean comparison: the
// high-quality run itself slid from 42 to 14 while it ran (a warm phone, a video playing in a corner), so the 13 may have been the phone and not the setting.
// LOW stays in the code as a switch that is always off, so the lighter paths can be read or tried again, but nothing chooses it.
const LOW = false;
const SCULPT = true;   // the painted low-poly style is the game's look
$('q').style.display = 'none';   // the Quality button: nothing left to choose

