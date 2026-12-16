# The Bath 🛁

A 66 s vertical blocky cat monologue: the grey tabby gloats over the dog's bath from the sink, leans in, falls in,
and ends up a wet rat next to a fluffy, winning dog. Final video: `final/The_Bath.mp4` (1080x1920, -14 LUFS).

| stage | where |
|---|---|
| script (approved v2, 235 words) | `plan/script.txt` |
| voice: ElevenLabs Jerry B. -> bored 1.3x (chosen) | `vo/voice_elevenlabs.mp3`, `vo/voice_tight.wav`, `vo/timings.json`; 1.45x kept in `vo/take_1.45/` |
| cast + bathroom look-dev | `out/bath_cast_sheet.jpg`, `out/bath_wet_cat.jpg`, `src/cat/BathLook.tsx` |
| shot plan (46 shots, anchored to words) | `plan/plan_src.py` -> `plan/SHOTS.md`, `plan/cues.json`, `src/plan.gen.ts` |
| staging | `src/cat/Film.tsx` |
| storyboard | `out/bath_storyboard.jpg` |
| sound (63 synthesised cues, no downloads) | `sound/`, preview `out/bath_mix_preview.mp3` |
| render | `bash tools/render_fast.sh` (28 min on 4 CPUs) |

Rebuild: `npm ci`, `HF_HUB_DISABLE_XET=1 python3 vo/prep_voice.py vo/voice.wav plan/script.txt --wpm 240` (only after a
new take), `python3 plan/plan_src.py vo/timings.json`, then `bash tools/render_fast.sh`. Lessons from this video are in
`.claude/skills/blocky-shorts-plus/references/pitfalls.md` (Lessons log, "The Bath") and CHANGELOG 2.5; the reusable
code is in `.claude/skills/blocky-shorts-plus/template/examples/bath/`.
