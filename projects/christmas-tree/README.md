# The Christmas Tree 🎄

A cat's honest thoughts, Christmas edition. 65 s, vertical 1080×1920, 52 shots, blocky 3D (Remotion + three.js).
Sequel to `projects/cat` ("Not Today, Mother"): same cat, Mother, dog and house.

**Final video:** `final/The_Christmas_Tree.mp4`
**Titles:** see `plan/titles.md`

## What's where
| path | what |
|---|---|
| `plan/script.txt` | the script with what we see on every line; `plan/voice_script.txt` the spoken lines only |
| `plan/plan_src.py` -> `src/plan.gen.ts`, `plan/SHOTS.md`, `plan/cues.json` | 52 shots and 75 sound cues anchored to words |
| `plan/storyboard/sheet_1..6.jpg` | the storyboard: the mid-frame of every shot, with time and words |
| `vo/voice_elevenlabs.mp3` | the uploaded ElevenLabs take (Jerry B.) |
| `vo/voice.wav`, `vo/voice_tight.wav`, `vo/timings.json` | after `bored_voice.sh` 1.3x and `prep_voice.py`: 64.5 s, 241 wpm, every word timed |
| `src/cat/xmas.tsx` | the tree and every Christmas prop |
| `src/cat/Film.tsx` | the staging and lens of every shot |
| `tools/render_fast.sh` | full render + sound mix |

## Rebuild
```bash
npm ci
bash vo/bored_voice.sh vo/voice_tight_orig.wav vo/voice.wav 1.3
HF_HUB_DISABLE_XET=1 python3 vo/prep_voice.py vo/voice.wav plan/voice_script.txt
python3 plan/plan_src.py vo/timings.json
bash tools/render_fast.sh 2        # -> out/renders/The_Christmas_Tree_v2.mp4 (~35 min on 4 CPUs)
```
Storyboard: render `CatMids` frames 0-51 as a jpeg sequence, then `python3 tools/board_sheet.py <dir> <out> 9`.

## Known weak shots (v1)
S20 (the 3:00 clock is small), S50 (Mother cut at the frame edge), S52 (the cat small beside the turkey).
