# The Cat Picked Me

"In this town, LeBron's cat picks his best friend." A LeBron town short with the cat from the cat videos
(46.2 s, 38 shots, vertical 1080x1920). Built from "The Juice Box" project (the town court, the park, the night street,
the living room, LeBron in the red 23 kit, the narrator in lime 1, the grey tabby, the golden dog, the mailman, the
mayor, Grandma Rose). Our own blocky designs; LeBron is a blocky town character in the red 23 kit, never a likeness.

**Hook:** frame 0 is the payoff moment (the cat on the narrator's shoe, the whole town staring); the first two lines
set the rule and open a question ("It picked me. Worst day of my life." Why would that be the worst day?). The
twist (~65%) answers it: the best friend gets the cat. The ending calls back to the tuna and the shoe ("Again.").

Script: `plan/script.txt` (one line per turn; lines 14, 18, 19 are LeBron).
Voice: a stand-in made locally with Kokoro TTS (`vo/make_voice.py`: narrator `am_puck`, LeBron `am_onyx`), tightened
to 0.2 s pauses (`vo/voice_tight.wav`, 251 wpm). To use a real recording, replace `vo/voice.wav` and re-run
`vo/prep_voice.py` and `plan/plan_src.py`: every shot, cue and caption moves with the words.

| path | what |
|---|---|
| `plan/plan_src.py` | the 38 shots and 32 sound actions, anchored to words -> `src/plan.gen.ts`, `plan/cues.json`, `plan/SHOTS.md` |
| `src/juice/Film.tsx` | every shot: stage (people, cats, props as pure functions of time) + lens (placed or `Fit`) |
| `src/juice/pick.tsx` | the new props: tuna can, the mayor's fish hat, LeBron's suitcase, catnip puff |
| `tools/hoops_check.sh` | per-frame checks of every shot (clashes, set, caption over faces, blocked / turned-away faces, lens in walls) |

```bash
npm ci
python3 vo/make_voice.py <dir with kokoro.onnx + voices.bin> 1.3      # stand-in voice (or drop in a recording)
HF_HUB_DISABLE_XET=1 python3 vo/prep_voice.py vo/voice.wav plan/script.txt
python3 plan/plan_src.py vo/timings.json
bash tools/hoops_check.sh                      # 0 shots with issues (S18: 6 frames of the lift itself)
export BLOCKY_BROWSER=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell
npx --no-install remotion bundle src/index.ts --out-dir=build
npx --no-install remotion render build Board out/board/vN --sequence --scale=0.4 --image-format=jpeg --gl=angle
python3 tools/board_sheet.py out/board/vN out/board/vN_sheet 7
npx --no-install remotion render build Film out/renders/catpick_vN.mp4 --gl=angle --concurrency=4 --codec=h264 --crf=16 --pixel-format=yuv420p --muted
python3 sound/mix.py --cues plan/cues.json --voice vo/voice_tight.wav --video out/renders/catpick_vN.mp4 --out final/The_Cat_Picked_Me.mp4
```
