# The Juice Box

A LeBron town short with the cat and the dog from the cat videos (55.6 s, 49 shots, vertical 1080x1920).
Built on the "Baby Bron" project (the town, the court, the bedroom, the kids, the narrator in lime 1) and the cat
project (the grey tabby, Mother, the golden dog). Our own blocky designs; LeBron is a blocky town character in the red
23 kit, never a likeness.

Script: `plan/script.txt` (with shot notes) and `vo/script.txt` (the lines as read).
Voice: `vo/voice_elevenlabs.mp3` (ElevenLabs "Mark"), sped 1.4x (`vo/voice_fast.wav`), pauses tightened to 0.2 s
(`vo/voice_tight.wav`, 252 wpm), then LeBron's lines pitched down 2.5 semitones (`vo/voice_mix.wav`, used in the mix).

| path | what |
|---|---|
| `plan/plan_src.py` | the 49 shots and 34 sound actions, anchored to words -> `src/plan.gen.ts`, `plan/cues.json`, `plan/SHOTS.md` |
| `src/juice/Film.tsx` | every shot: stage (people, cats, props as pure functions of time) + lens (placed or `Fit`) |
| `src/juice/party.tsx` | LeBron's house (open doorway, hinged door, window sill for the cat, porch deck, party lights, balloons, banner), juice box, cake, gold key, invite / NOT YOU cards, leaf |
| `src/juice/cast.ts` | LEBRON, LIL_BRON, LIL_ME, MAILMAN, MAYOR, GRANDMA, MOTHER (+ the Baby Bron cast) |
| `src/juice/kitty.tsx` | the cat from the cat project |
| `tools/hoops_check.sh` | per-frame checks of every shot (clashes, set, caption over faces, blocked / turned-away faces, lens in walls) |

```bash
npm ci
python3 plan/plan_src.py vo/timings.json
bash tools/hoops_check.sh                      # must print 0 shots with issues
export BLOCKY_BROWSER=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell
npx --no-install remotion bundle src/index.ts --out-dir=build
npx --no-install remotion render build Board out/board/vN --sequence --scale=0.4 --image-format=jpeg --gl=angle
python3 tools/board_sheet.py out/board/vN out/board/vN_sheet 7
npx --no-install remotion render build Film out/renders/juice_vN.mp4 --gl=angle --concurrency=4 --codec=h264 --crf=16 --pixel-format=yuv420p --muted
python3 sound/mix.py --cues plan/cues.json --voice vo/voice_mix.wav --video out/renders/juice_vN.mp4 --out final/The_Juice_Box.mp4
```
