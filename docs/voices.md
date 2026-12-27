# Voices

Troy, 27 Dec 2026: the men get recorded voices, made with ElevenLabs, set up at camp first. This replaces the earlier rule that the game's talk is text only. The words stay on screen.

## How a line gets a voice

1. **The words first.** Claude writes the script; Troy reads it before anything is recorded (his rule, 27 Dec).
2. **The man's voice.** Each man has one, designed in ElevenLabs from a written description. Nobody real is copied. Troy hears it in the ElevenLabs card in the chat ("always preview voices with this thing") and picks. It is written under `cast` in `assets/voices/voices.json`.
3. **The recording.** Model `eleven_v4`, a long passage in one go (it is acted better than single lines), with notes on how it is said in square brackets. One take as a rule. Troy hears it in the card.
4. **Into the game.** `python3 tools/voice.py <recording> <name>` sets the loudness and size and writes `assets/voices/voice-<name>.mp3`. The words and the time each line begins and ends go in `voices.json` (`tools/voice.py <recording> --pauses` finds the gaps).
   **Too fast?** `python3 tools/pace.py <recording> <name> <tempo> <pause> [line:extra ...]` slows a finished recording without changing the pitch and lengthens the gaps between his sentences, and moves the times of the words to match. It works from the recording as it came, so it can be run again with other numbers. Rourke's speech (Troy, 27 Dec: "slow it down just a tad bit"): 0.96 and 0.2 s, 2 min 31 s became 2 min 48 s.
5. The build copies the sound files beside the page; `11-voice.js` fetches one when it is about to be wanted. Without a recording, a line comes up as text with the old three-note murmur.

A scene with a voice keeps time by the voice, so the cuts and the words fall where he says them even when the picture drops frames. The camera cuts to what is being talked about.

## Mouths

Each named man's head has a second shape beside its own, with the mouth well open (`talk` at the end of `trialHeadGeo` in `08-trial-heads.js`): the jaw comes down, the line of the mouth opens, the edge of the upper teeth shows. When a recording loads, `voiceEnv` in `11-voice.js` listens to it fifty times a second: loud opens the mouth, a hiss or a gap shuts it. `mouthStep` sets the man whose recording is playing. Nothing is done by hand, so it works for any line. A man who is to be seen speaking wants a moustache that stays above the lip. Rourke's is `stache: 'full'` (27 Dec, evening): a wide dark crescent with pointed tips, because the trimmed one could barely be seen from a few steps off.

## Cost

About half a credit a character on the Creator plan, notes on delivery included: Rourke's speech (2 min 12 s) was 1,326 credits a take, the part added to it 204. The plan has about 121,000 a month.

## Done

Capt. Rourke's first speech (`sceneAddress` in `19-scene.js`; he stands, walks the front rank, stops in front of Hollis and Novak, turns to look at the mountain, all on the words): take two, with the part about the men who will not live to see the end of the war joined in after "come home". The camera (27 Dec, evening; Troy: "when the camera jumps a bit too might be slightly over doing it"): twenty-five pictures of about seven seconds, down from forty-one. It cuts only to show something else; where it stays on him it is one slow move in. Check: `node tests/speech.mjs <name>` with a server on 8767 (a still from every shot; `FL_SHOTS=3,9` for some; `FL_STILLS=0` plays it in real time).

## To do

The camp's orders and the rest of the men; the lines said in play (`say`, `order`), which do not look for a recording yet.
