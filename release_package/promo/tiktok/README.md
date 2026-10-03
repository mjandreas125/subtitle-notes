# Subtitle Notes — TikTok promo (9:16)

Output: `out/SubtitleNotes-TikTok-ru.mp4`, `out/SubtitleNotes-TikTok-en.mp4`
(1080×1920, 30 fps, H.264 + AAC, −14 LUFS).

## Rebuild

```powershell
powershell -File build.ps1              # both languages, from scratch
powershell -File build.ps1 -Langs en    # one language
```

Steps it runs per language:

1. `voice.py <lang>` — Microsoft neural voice (edge-tts), one call per scene with
   word boundaries → `build/<lang>/timeline.json` (everything is cut to this).
2. `render.mjs --lang <lang>` — headless Chrome seeks `film.html` frame by frame.
   Also writes `build/<lang>/sfx.json` (sound cues declared by the scenes).
3. `mix.py <lang>` — synthesised music (no samples, nothing licensed), effects,
   voice ducking; the music freezes while the picture is frozen.
4. `encode.py <lang>` — voice EQ/compression, mix, loudness, MP4.

## Change things

- **Words / voice-over:** `script.json`. `say` is what the voice reads, `show` is
  the caption; both split by `|` into the same number of phrases. Phrases are
  also the cues the animation lands on.
- **Voice:** `voices` in `script.json`. Samples of the alternatives are in
  `samples/` (run `python voice_samples.py` to regenerate).
- **Picture:** `scene.js` (strings per language at the top), styles in `film.html`.
- **Preview a moment:** `node render.mjs --lang ru --times 9.9,11.4` then
  `python sheet.py ru`, or open `film.html?lang=ru&play=1` from a local server.

Facts shown were checked against the app: the gestures, the two games, the
setting labels (taken from the app's own translations), sync targets and the 14
languages. `record` → «судимость» (not «рекорд») and «pas dans son assiette» →
"not feeling well" are the app's own demo lines.
