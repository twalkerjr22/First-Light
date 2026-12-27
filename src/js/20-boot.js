// ---------- boot ----------
async function boot() {
  const say = t => { $('go').textContent = t; };
  const gl = new GLTFLoader(); gl.register(parser => { parser.textureLoader = new THREE.TextureLoader(parser.options.manager); return { name: 'FL_plain_images' }; });   // pictures inside the models load as ordinary images
  const [hdr, sol] = await Promise.all([loadSky(), loadModel(gl, 'soldier.json'), buildGround()]); const grassG = null, r1 = null, r2 = null, r3 = null;
  try { await Promise.all(["600 84px Oswald", "700 40px 'Stardos Stencil'", "400 16px 'Courier Prime'", "700 16px 'Courier Prime'"].map(f => document.fonts.load(f))); } catch (e) {}   // the sign over the gate is painted with the first; the menus are lettered with the others
  { // the photographed sky is shown as it is; the light it casts on the forest is balanced a little warmer, the way a camera would expose for the trees
    const src = hdr.image.data, w = hdr.image.width, h = hdr.image.height, envD = new Float32Array(src.length), bgD = new Uint16Array(src.length);
    const r0 = Math.floor(h * 0.44);   // everything in the photograph from just above its own hills down is replaced by the clear sky above them
    for (let i = 0; i < src.length; i += 4) { const row = (i / 4 / w) | 0; if (row > r0) { const j = (r0 * w + (i / 4) % w) * 4; for (let c = 0; c < 3; c++) bgD[i + c] = bgD[j + c]; bgD[i + 3] = bgD[j + 3]; }
      const r = src[i], g = src[i + 1], b = src[i + 2], l = r * 0.3 + g * 0.55 + b * 0.15; envD[i] = lerp(l, r, 0.6) * 1.04; envD[i + 1] = lerp(l, g, 0.6) * 1.05; envD[i + 2] = lerp(l, b, 0.6) * 0.8; envD[i + 3] = 1; if (row <= r0) for (let c = 0; c < 4; c++) bgD[i + c] = THREE.DataUtils.toHalfFloat(Math.min(c === 3 ? 1 : src[i + c], 60000)); }
    const mk = (data, type, filter) => { const t = new THREE.DataTexture(data, w, h, THREE.RGBAFormat, type); t.mapping = THREE.EquirectangularReflectionMapping; t.colorSpace = THREE.LinearSRGBColorSpace; t.minFilter = t.magFilter = filter; t.flipY = true; t.needsUpdate = true; return t; };   // rows arrive top first, as in any image
    scene.background = mk(bgD, THREE.HalfFloatType, THREE.LinearFilter); scene.environment = mk(envD, THREE.FloatType, THREE.NearestFilter); scene.backgroundIntensity = 0.62; scene.environmentIntensity = 0.95; scene.backgroundBlurriness = 0.02;   // the sky reads as a soft painted wash
  }
  say('Raising the camp\u2026'); await new Promise(r => setTimeout(r, 30)); buildCamp(); buildRidges(); buildCairn(); buildMap();
  say('Planting trees\u2026'); await new Promise(r => setTimeout(r, 30));
  for (const name in KINDS) { plant(name, growKind(name)); await new Promise(r => setTimeout(r, 0)); }
  await buildGrass(grassG); buildRocks([r1, r2, r3]);
  say('Calling the company to fall in\u2026'); await new Promise(r => setTimeout(r, 30));
  buildTrooper(sol); buildMen(); buildGuns();
  player.y = Math.max(heightAt(player.x, player.z), floorAt(player.x, player.z));
  if (TEST) renderer.info.autoReset = false;
  window.__g = { SC, VO, voiceLoad, voiceMouth, VOICES, TURN, SW, sceneAddress, voiceAt, recPose, courseStep, get REC() { return REC; }, RJUMP, CRAWL, diveSet: typeof diveSet === "function" ? diveSet : null, STAND_SIGN: typeof STAND_SIGN === 'object' ? STAND_SIGN : null, eyeLids: typeof eyeLids === 'object' ? eyeLids : null, SPEEDOFF, SPD: typeof SPD === 'object' ? SPD : null, lookSpeed: typeof lookSpeed === 'function' ? lookSpeed : null, FARSH, saluteNow, TK, convo, convoPress, convoPick, convoMove, convoTick, whitlockTalk, lookTalk: typeof lookTalk === 'function' ? lookTalk : null, STEP, stepBuf, stepRec, groundKind, snd: () => ({ ac, master }), sfxAll: sfx, SC, sceneAddress, sceneOpening, sceneSkip, sceneTick, choice, choicePick, standing, rkBand, rpgDay, penCPs, trailCurve, LOCKERS, INSP, inspTick, inspStart, inspFix, huts, FAULT, ORD, order, orderAck, orderTick, sayFor, sayLine, tip, tipOff, youCard, NAV, navMove, navAct, toMenu, cardsBet, GOODS, novakStock, useItem, giveItem, openMan, manUse, novakOpen, regard, morale, trustOf, trustBand, moraleBand, talk, sunLight, cg, cardsDeal, cardsHit, cardsStand, cardsLeave, cardsSit, CARD_SPOTS, cardSeatOf, WASH, spirit, earn, openSheet, closeSheet, sheetStep, sheetMove, sheetAct, sfx, skill, skillBuy, perk, perkPick, picksLeft, picksOpen, shotMul, sheetBack, SH, SKILL_LIST, aimMul, reloadMul, spiritBand, cardsOn, payTick, CZ, RZ, RXO, HQ, BARRACKS, TENTS, JUMP, WAY, wayAdj, stats, boxes, joy, setSprint, sprintIs: () => sprintOn, setDoor, doors, meal, beacon, keys, units, GUARD, RT, DAY, CALLS, daySnap, dayHud, sleepers, beds, MESS, men, mates, cadre, capt, targets, solids, movers, fire, reload, drink, equip, begin, beginRoam, enterStage, advance, startRange, finishMission, saveStage, refreshMenu, courseCPs, penCPs, topAt, doors, usables, home, findFocus, useFocus, getFocus: () => focus, getMode: () => mode, toggleBig, updateSleep, segLen: SEGLEN, game, runCPs, getSave: () => save, squad: () => squadState, track: () => [trackS, trackV], floors, floorAt, skin: () => trooperSkin.image.toDataURL('image/jpeg', 0.9), boxes, THREE, scene, camera, renderer, player, update, render, stats, forest, heightAt, TR, startS, SUN, LOW, start, keys, info: () => renderer.info.render };
  $('go').disabled = false; refreshMenu();
  if (TEST) return;
  let last = performance.now();
  (function loop(now) { requestAnimationFrame(loop); if (PACE.ms && now - last < PACE.ms - 3) return;   /* the look test can hold the game to 30 pictures a second, to see whether a phone that is asked for less keeps its pace (it slows itself down when it runs hot) */
    const dt = Math.min(0.05, (now - last) / 1000); last = now; const t0 = performance.now(); update(dt); const t1 = performance.now(); render(); FRAME_MS.game += t1 - t0; FRAME_MS.draw += performance.now() - t1; })(last);
}
boot().catch(e => { console.error(e); $('go').textContent = 'Could not load'; $('note').textContent = String(e && e.message || e); });
