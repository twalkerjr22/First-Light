# Voices

Troy, 27 Dec 2026: the men get recorded voices, made with ElevenLabs, set up at camp first. This replaces the earlier rule that the game's talk is text only. The words stay on screen.

## How a line gets a voice

1. **The words first.** Claude writes the script; Troy reads it before anything is recorded (his rule, 27 Dec).
2. **The man's voice.** Each man has one, designed in ElevenLabs from a written description. Nobody real is copied. Troy hears it in the ElevenLabs card in the chat ("always preview voices with this thing") and picks. It is written under `cast` in `assets/voices/voices.json`.
3. **The recording.** Model `eleven_v4`, a long passage in one go (it is acted better than single lines), with notes on how it is said in square brackets. One take as a rule. Troy hears it in the card.
4. **Into the game.** `python3 tools/voice.py <recording> <name>` sets the loudness and size and writes `assets/voices/voice-<name>.mp3`. The words and the time each line begins and ends go in `voices.json` (`tools/voice.py <recording> --pauses` finds the gaps).
5. The build copies the sound files beside the page; `11-voice.js` fetches one when it is about to be wanted. Without a recording, a line comes up as text with the old three-note murmur.

A scene with a voice keeps time by the voice, so the cuts and the words fall where he says them even when the picture drops frames. The camera cuts to what is being talked about.

## Cost

About half a credit a character on the Creator plan, notes on delivery included: Rourke's speech (2 min 12 s) was 1,326 credits a take, the part added to it 204. The plan has about 121,000 a month.

## Done

Capt. Rourke's first speech (`sceneAddress` in `19-scene.js`): take two, with the part about the men who will not live to see the end of the war joined in after "come home". Check: `node tests/speech.mjs <name>` with a server on 8767 (a still from every shot; `FL_SHOTS=3,9` for some; `FL_STILLS=0` plays it in real time).

## To do

Mouths that move with the voice; the camp's orders and the rest of the men; the lines said in play (`say`, `order`), which do not look for a recording yet.
