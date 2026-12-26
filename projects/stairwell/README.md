# Don't Take The Back Stairs
2:18, 1080x1920, 30 fps, 66 shots, 4153 frames. Theo the hall monitor is trapped in a looping stairwell; the only way
out is if somebody else walks in. Script `plan/script.txt`, story `plan/story.md`, stills `storyboard_v1.jpg`.

## Where things are
- `src/stairs/shots.tsx`: per shot the words, world, actors and lens (this alone draws the storyboard).
- `src/stairs/live.tsx`: `LIVE[n]`, the action and camera of shot n, one line per shot.
- `src/stairs/Film.tsx`: `stageAt(frame)` is pure, so the checks run in Node in seconds without rendering.
- `src/stairs/timing.ts`: made by `tools/plan.py` from the voice. Do not edit.
- Conventions: yaw 0 faces +z, pi faces the stairwell door; body-left = +x; stairwell x, z within 2.2, floor height 2.6,
  door at z = -2.2 (1.3 wide, hinge at x = -0.65); hallway x within 2.1, locker fronts at 1.85.

## Rebuild (run inside this folder; needs numpy and faster-whisper for the Python steps)
```
npm ci
python vo/prep_voice.py --no-whisper                                      # voice_take1.mp3 -> vo/voice_tight.wav
ffmpeg -i vo/voice_tight.wav -filter:a atempo=1.2 vo/voice_final.wav      # version B, the approved speed
python tools/plan.py && python sound/score.py && python tools/cues.py
python sound/mix.py --cues plan/cues.json --voice vo/voice_final.wav --music music/score.wav --out out/mix.wav --stems
bash tools/check.sh && bash tools/overlap.sh 1                            # every frame, a few seconds
bash tools/peek.sh <tag> 1 66                                             # 3 stills a shot -> out/<tag>/s*.jpg
bash tools/render.sh <new name> Film 3                                    # or FilmDraft; resumable
```
- `BLOCKY_BROWSER` must point to a Chrome headless shell. Use a NEW render name after any code change: the bundle is
  made once per name.
- Times on 4 CPUs without a GPU, 3 parts at once: half-size draft 21 min, full size 68 min.

## Checks at delivery
`overlap.sh 1`: 0. `check.sh`: 7 notes left, looked at and kept (snap zoom in 4; quick arm moves in 10, 14, 38; a dash
in 24; lens close to the lockers in 9 and 46). Loudness -14.0 LUFS, peak -0.8 dBFS. The first and last frames are close
but not identical (0.114). In front of the lens people may still pass each other (Theo's arm and a kid in 13).
