// ---------- pay, and cards out of doors ----------
// Money is kept in cents. Pay comes once for each day you wake to. Off duty, a few of the platoon play twenty-one at a plank table out of doors;
// there is an empty crate at each table, and you can sit in. What the man holding the bank says is in CARD_LINES below; the wording is kept on the men's page
// (First Light: The men of Dog Company), drafted by Claude and edited by Troy. Change it there first, then here.
const PAY_IN_HAND = 4000;   // what reaches your pocket on pay day (a second lieutenant's base pay in 1942 was $150 a month; how much of it is left in hand is Troy's to set)
const money = c => '$' + (c / 100).toFixed(2), coins = c => c < 100 ? c + '\u00A2' : money(c);
if (typeof save.cash !== 'number') save.cash = 0;
const cashFix = () => { if (typeof save.cash !== 'number' || isNaN(save.cash)) save.cash = 0; return save.cash; };   // a new save has no money written in it yet, and adding pay to nothing gave "$NaN" and an empty pocket on every first day
function payTick() { if (!inCamp() || save.paidDay === save.day) return; save.paidDay = save.day; cashFix(); save.cash += PAY_IN_HAND; persist(); toast('Pay day \u00B7 ' + money(PAY_IN_HAND) + ' in hand'); }

// where the games are: the middle of each table, the way a man walks in to it from the camp's streets, and which of the platoon holds the bank there
const CARD_SPOTS = [
  { x: -10, z: 39.6, via: [[-2, 26], [-2, 39.6], [-6.4, 39.6]], bank: 2 },      // between two barracks, west of the company street
  { x: 34.5, z: 38, via: [[34.5, 27], [34.5, 35.6]], bank: 4 },                // on the open ground west of the tents
];
const CARD_SEATS = [[0.42, -0.8, 0], [-0.42, -0.8, 0], [-0.42, 0.8, Math.PI]], CARD_YOU = [0.42, 0.8];   // three of the platoon (the bank faces you across the board), and the empty crate
// Who sits down changes from day to day (Troy: the same faces every night is not a living camp, and this carries to later camps). The two bank men hold their tables;
// the other places go to whoever feels like a game tonight, by how keen each man is. Worked out from the day's number, so a day reloaded looks the same.
const CARD_KEEN = { 'Cpl. Dunne': 0.15, 'Pvt. Hollis': 0.2, 'Pvt. Oyler': 0.7, 'Pvt. Lindqvist': 0.9, 'Pvt. Castellano': 0.5, 'Pvt. Rudd': 0.75, 'Pfc. Novak': 0.55, 'Pvt. Avery': 0.6, 'T/5 Pruitt': 0.25 };
let cardNightDay = -1, cardNight = new Map();
function cardSeats() {
  const day = save.day || 1; if (day === cardNightDay) return cardNight; cardNightDay = day; cardNight = new Map();
  let on = CARD_SPOTS.filter((sp, t) => mates[sp.bank] && hash(day * 7919 + t * 104729, 31 + t) < 0.85); if (!on.length) on = [CARD_SPOTS[day % CARD_SPOTS.length]];   /* now and then a table stands empty, never both */
  const seat = (k, sp, i) => cardNight.set(k, { sp, x: sp.x + CARD_SEATS[i][0], z: sp.z + CARD_SEATS[i][1], yaw: CARD_SEATS[i][2] });
  on.forEach(sp => seat(sp.bank, sp, 0));
  const keen = mates.filter(m => hash(day * 31 + m.k, 7) < (CARD_KEEN[m.name] || 0)).sort((a, b) => hash(day * 57 + a.k, 11) - hash(day * 57 + b.k, 11));
  keen.slice(0, on.length * 2).forEach((m, n) => seat(m.k, on[n % on.length], 1 + (n / on.length | 0)));   /* dealt round the tables, so neither bank sits alone while the other has a crowd */
  return cardNight;
}
const cardSeatOf = k => cardSeats().get(k) || null;
const cardBank = sp => mates[sp.bank], cardsOn = sp => inCamp() && DAY.block === 'free' && !!cardBank(sp) && cardBank(sp).cards && cardBank(sp).mode === 'sit';
function buildCards() {   // a plank across a packing case, a box to sit on at each place, a lantern, and the cards and small change of a game in progress
  const TIN = 0xb8b4a8, PAPER = 0xe9e2cc;
  for (const sp of CARD_SPOTS) { const { x, z } = sp;
    crate(x, 0.35, z, 0.04, 0); put(cbox(1.8, 0.05, 0.98, 0.012), C.wood, x, 0.755, z, 0, { tex: 'wood', lo: 0.95, hi: 1.1 }); addBox(x - 0.9, x + 0.9, z - 0.49, z + 0.49);
    for (const [dx, dz] of [...CARD_SEATS, CARD_YOU]) { const sx = x + dx, sz = z + dz, r = (dx + dz) * 0.22; put(bx(0.46, 0.45, 0.36), 0x5d6340, sx, 0.225, sz, r, { tex: 'wood', lo: 0.85, hi: 1.06 }); put(bx(0.48, 0.04, 0.38), 0x474c30, sx, 0.45, sz, r, flat(1.05)); put(bx(0.2, 0.07, 0.37), 0xd8d2b8, sx, 0.3, sz, r, flat(0.95)); }   /* ammunition boxes to sit on */
    put(cyl(0.07, 0.085, 0.05, 8), 0x3a3d3f, x - 0.66, 0.805, z + 0.22); put(cyl(0.055, 0.055, 0.17, 8), 0xffe2a0, x - 0.66, 0.915, z + 0.22, 0, flat(2.6)); put(cyl(0.03, 0.075, 0.05, 8), 0x3a3d3f, x - 0.66, 1.025, z + 0.22); put(new THREE.TorusGeometry(0.07, 0.008, 4, 10), 0x3a3d3f, x - 0.66, 1.095, z + 0.22);   // the lantern
    SKY.lamps.push([x - 0.66, 1.3, z + 0.22]);
    for (let i = 0; i < 9; i++) { const a = hash(i * 7 + x, 3) * 6.28; put(bx(0.062, 0.003, 0.088), i % 4 ? PAPER : 0x7a2a26, x + 0.1 + (hash(i, x) - 0.5) * 0.9, 0.783 + i * 0.0008, z + (hash(i * 3, z) - 0.5) * 0.56, a, flat(1)); }   // cards, some face down
    put(bx(0.064, 0.02, 0.09), 0x7a2a26, x + 0.62, 0.791, z - 0.24, 0.3, flat(1));   // the pack
    for (let i = 0; i < 7; i++) put(cyl(0.012, 0.012, 0.003, 7), i % 3 ? TIN : 0xb08a4a, x + 0.15 + (hash(i * 5, 9) - 0.5) * 0.5, 0.783, z + (hash(i * 11, 2) - 0.5) * 0.4, 0, flat(1.1));   // small change
    const s = { x: x + CARD_YOU[0], z: z + CARD_YOU[1], ax: x + CARD_YOU[0], az: z + CARD_YOU[1] + 0.78, yaw: 0, cards: true, sp };
    usables.push({ x: s.x, z: s.z + 0.3, reach: 1.7, when: () => cardsOn(sp) && !player.seat, label: () => 'Sit in on the game of twenty-one', act: () => cardsSit(s), hl: { c: [s.x, 0.24, s.z], s: [0.5, 0.48, 0.5] } });
  }
}

// ---- what the bank man says, at six moments of a game ----
const CARD_LINES = {
  'Pfc. Marchetti': {   /* the steady hand: quiet, exact figures */
    greet: 'Evening, sir. Twenty-one. The bank stands on seventeen and pays what it owes.',
    win: 'That\u2019s yours, sir. Count it if you like. I did.',
    lose: 'Bank takes it, sir. Nothing personal in arithmetic.',
    broke: 'You\u2019re light, sir. I don\u2019t hold markers, not even an officer\u2019s.',
    leave: 'Good night, sir. The seat will be here tomorrow.',
    call: 'That\u2019s the call. Cards down, gents. Square up.',
  },
  'Pvt. Brennan': {   /* the talker: quick, jokes at his own expense */
    greet: 'Pull up a box, Lieutenant. Your money spends the same as ours.',
    win: 'Well, look at that. Remind me not to play cards with an educated man.',
    lose: 'Tough luck, sir. If it helps, it\u2019s going to a good home.',
    broke: 'Cleaned out, sir? Payday comes round again. It always does.',
    leave: 'Leaving while you can still afford to, sir. Smartest man at the table.',
    call: 'There goes the bugle. Saved, sir, whichever one of us was losing.',
  },
};
const cardBankName = () => (cg.sp && cardBank(cg.sp) ? cardBank(cg.sp).name : ''), cardLine = id => (CARD_LINES[cardBankName()] || {})[id] || '';

// ---- twenty-one: one pack, the bank draws to seventeen, a natural pays three to two ----
const cg = { sp: null, pack: [], you: [], bank: [], bet: 25, phase: 'bet', msg: '', say: '', shown: false, end: 1e9 }, CARD_MINUTES = 2.5;
const CARD_BETS = [10, 25, 50, 100], RANKS = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'], SUITS = ['\u2660', '\u2665', '\u2666', '\u2663'];
const handOf = h => { let t = 0, aces = 0; for (const c of h) { const r = c % 13; t += r === 0 ? 11 : r >= 9 ? 10 : r + 1; if (r === 0) aces++; } while (t > 21 && aces) { t -= 10; aces--; } return t; };
function cardDraw() { if (cg.pack.length < 12) { cg.pack = [...Array(52).keys()]; for (let i = 51; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [cg.pack[i], cg.pack[j]] = [cg.pack[j], cg.pack[i]]; } } return cg.pack.pop(); }
function cardsSettle(win, msg) { save.cash += win; persist(); cg.phase = 'done'; cg.shown = true; cg.msg = msg; cg.say = win > cg.bet ? cardLine('win') : win === 0 ? cardLine('lose') : ''; /* a stand-off passes without a word */ if (win > 0) sfx.good(); cardsDraw(); }
function cardsBet(d) { if (cg.phase === 'play') return; const i = clamp(CARD_BETS.indexOf(cg.bet) + d, 0, CARD_BETS.length - 1); if (CARD_BETS[i] !== cg.bet) { cg.bet = CARD_BETS[i]; sfx.uiMove(); cardsDraw(); } }   // the stake, one step up or down: the arrow keys, or the d-pad
function cardsDeal() {   // the clock stands still while the card screen is up, so every hand costs a few minutes of the evening instead
  if (cg.phase === 'play') return; cashFix(); sfx.uiTab(); if (DAY.t >= cg.end) { cg.phase = 'over'; cg.msg = 'The call has sounded. The game is over.'; cg.say = cardLine('call'); return cardsDraw(); } if (save.cash < cg.bet) { cg.msg = 'You haven\u2019t got ' + coins(cg.bet) + ' to put down.'; cg.say = cardLine('broke'); return cardsDraw(); }
  save.cash -= cg.bet; DAY.t += CARD_MINUTES; spirit(3, 'A game of cards', 'cards'); regard(mates.filter(m => { const cs = cardSeatOf(m.k); return cs && cs.sp === cg.sp; }).map(m => m.name), 2, 'You sat in on his card game', 'cards'); morale(1, 'You played cards with the men', 'cards'); cg.you = [cardDraw(), cardDraw()]; cg.bank = [cardDraw(), cardDraw()]; cg.shown = false; cg.phase = 'play'; cg.say = ''; cg.msg = 'Your ' + coins(cg.bet) + ' is down.';
  const y = handOf(cg.you), b = handOf(cg.bank);
  if (y === 21) return b === 21 ? cardsSettle(cg.bet, 'Twenty-one each. A stand-off: your money comes back.') : cardsSettle(cg.bet + Math.round(cg.bet * 1.5), 'Twenty-one in two cards. The bank pays you ' + coins(Math.round(cg.bet * 1.5)) + '.');
  if (b === 21) return cardsSettle(0, 'The bank turns up twenty-one. Your ' + coins(cg.bet) + ' is gone.');
  persist(); cardsDraw();
}
function cardsHit() { if (cg.phase !== 'play') return; sfx.uiTab(); cg.you.push(cardDraw()); const y = handOf(cg.you); if (y > 21) return cardsSettle(0, y + '. Over. The bank takes your ' + coins(cg.bet) + '.'); cg.msg = y === 21 ? 'Twenty-one.' : 'You have ' + y + '.'; cardsDraw(); }
function cardsStand() {
  if (cg.phase !== 'play') return; sfx.uiPick(); while (handOf(cg.bank) < 17) cg.bank.push(cardDraw()); const y = handOf(cg.you), b = handOf(cg.bank);
  if (b > 21) cardsSettle(cg.bet * 2, 'The bank goes over with ' + b + '. You win ' + coins(cg.bet) + '.');
  else if (y > b) cardsSettle(cg.bet * 2, 'Your ' + y + ' beats the bank\u2019s ' + b + '. You win ' + coins(cg.bet) + '.');
  else if (y === b) cardsSettle(cg.bet, y + ' each. A stand-off: your money comes back.');
  else cardsSettle(0, 'The bank has ' + b + ' to your ' + y + '. Your ' + coins(cg.bet) + ' is gone.');
}
function cardFace(c, down) { const d = document.createElement('div'); d.className = 'pc' + (down ? ' down' : (c / 13 | 0) % 3 ? ' red' : ''); if (!down) { const r = document.createElement('b'), s = document.createElement('i'); r.textContent = RANKS[c % 13]; s.textContent = SUITS[c / 13 | 0]; d.append(r, s); } return d; }
function cardsDraw() {
  const play = cg.phase === 'play'; $('cgTag').textContent = 'Twenty-one \u00B7 the bank is ' + (cg.sp && cardBank(cg.sp) ? cardBank(cg.sp).name : 'one of the platoon');
  for (const [box, hand, mine] of [[$('cgBank'), cg.bank, false], [$('cgYou'), cg.you, true]]) { box.textContent = ''; hand.forEach((c, i) => box.append(cardFace(c, !mine && i === 1 && !cg.shown))); }
  $('cgBankN').textContent = cg.bank.length ? (cg.shown ? handOf(cg.bank) : 'one card hidden') : ''; $('cgYouN').textContent = cg.you.length ? handOf(cg.you) : '';
  $('cgSay').textContent = cg.say ? cardBankName() + ': \u201C' + cg.say + '\u201D' : ''; $('cgMsg').textContent = cg.msg; $('cgCash').textContent = 'In your pocket: ' + money(cashFix());
  const bets = $('cgBets'); bets.textContent = ''; for (const b of CARD_BETS) { const e = document.createElement('button'); e.textContent = coins(b); e.className = b === cg.bet ? '' : 'ghost'; e.disabled = play; e.onclick = () => { cg.bet = b; sfx.uiMove(); cardsDraw(); }; bets.append(e); }
  $('cgDeal').classList.toggle('hidden', play || cg.phase === 'over'); $('cgHit').classList.toggle('hidden', !play); $('cgStand').classList.toggle('hidden', !play); $('cgDeal').textContent = cg.phase === 'done' ? 'Deal again' : 'Deal';
  keyText($('cgKeys'), cg.phase === 'over' ? how('[Esc] leave', '[B] leave', '') : how('[Space] ' + (play ? 'another card \u00B7 [S] stand' : 'deal \u00B7 [\u2190][\u2192] change your stake') + ' \u00B7 [Esc] leave', '[A] ' + (play ? 'another card \u00B7 [X] stand' : 'deal \u00B7 [D-pad] change your stake') + ' \u00B7 [B] leave', ''));
}
function cardsSit(s) { const p = player; p.seat = s; Object.assign(p, { x: s.x, z: s.z, yaw: s.yaw, pitch: -0.2, vx: 0, vz: 0, crouch: false }); p.y = Math.max(heightAt(s.x, s.z), floorAt(s.x, s.z)); p.vy = 0;
  cg.sp = s.sp; cg.end = (CALLS.find(c => c.at > DAY.t) || { at: 1440 }).at; cg.you = []; cg.bank = []; cg.phase = 'bet'; cg.shown = false; cg.msg = 'Choose your stake and deal. Nearest to twenty-one without going over wins.'; cg.say = cardLine('greet'); mode = 'cards'; cashFix(); sfx.uiOpen(); cardsDraw(); $('cards').classList.remove('hidden'); hideTouch(); document.exitPointerLock?.(); }
function cardsLeave() {   // a hand you walk away from is a hand you lose
  if ($('cards').classList.contains('hidden')) return; sfx.uiClose(); $('cards').classList.add('hidden'); if (cg.phase !== 'over' && cardLine('leave')) say(cardBankName(), cardLine('leave'), 4.5); /* after the call he has already had his say */ cg.phase = 'bet'; if (mode === 'cards') { mode = 'play'; if (TOUCH) showTouch(); else { try { $('c').requestPointerLock()?.catch?.(() => {}); } catch (e) {} } }
  const p = player, s = p.seat; if (s && s.cards) { p.seat = null; p.x = s.ax; p.z = s.az; p.vx = p.vz = 0; }
}
$('cgDeal').onclick = cardsDeal; $('cgHit').onclick = cardsHit; $('cgStand').onclick = cardsStand; $('cgLeave').onclick = cardsLeave;
