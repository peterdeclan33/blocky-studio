# Example: "Not Today, Mother" (cat monologue, 48 s, 37 shots)

A deadpan cat narrates ignoring its owner, getting jealous of the dog, and getting "not today" back at 3 a.m.
Copy these into a project made from the template: `*.tsx`/`*.ts` -> `src/cat/`, `cat_check.*` + `board_sheet.py`
-> `tools/`, `plan_src.py` + `script.txt` -> `plan/`. Register `Cat`, `CatSub`, `CatMids`, `CatLook` in `src/Root.tsx`.

| file | what |
|---|---|
| `kitty.tsx` | blocky grey tabby: `CatPose` (sit, loaf, walk, pitch, air, head yaw/pitch/roll, ears, tail, paw swat), `CatFace` decals (bored, smug, annoyed, wide, side, squint, content, stare, blink, meow), `catPoints()` for framing/checks |
| `dog.tsx`, `body.ts` | golden dog; OBB helpers (overlap, segment hit, sole height) |
| `sets.tsx` | HOME (kitchen + living room: fridge, counter, couch, table, phone, lamp, window, wallpaper, front wall) and BEDROOM (bed, duvet, pillow, nightstand, 3:00 clock, door ajar); `boxesOf()` collision boxes |
| `cast.ts`, `moods.ts` | Mother (day sweater / pyjamas, ADULT 1.18); moods home, shade, night |
| `Film.tsx` | 37 per-shot stages (`stageAt`) + lenses (`camFor`: Fit or placed); seated adult on a couch, lying in bed, cat on a face |
| `Mids.tsx`, `LookDev.tsx` | storyboard (frozen mid-frame per shot) and look-dev sheet |
| `cat_check.ts` | per-frame clash checker: people/cat/dog OBB overlaps, set intersections, sink/hover, paws on surfaces, lens inside geometry, subject facing/cut off/blocked. Must print 0 shots before any render |
| `bored_voice.sh` | voice post: faster + bored without chipmunk |
