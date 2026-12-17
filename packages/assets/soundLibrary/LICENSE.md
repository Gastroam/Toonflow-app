# ToonFlow CC0 sound library — license and provenance

Everything under `sfx/` in this directory is **CC0 1.0** (public domain
dedication, https://creativecommons.org/publicdomain/zero/1.0/). It may be
used in commercial and monetized productions, modified, and redistributed
inside a video, with no attribution required.

## Provenance

Copied unchanged (file bytes; only filenames were converted to
`lowerCamelCase` per repository naming rules — `catalog.json` keeps the
`upstreamId` of every file) from the library of
`kmilo93sd/agent-video-editor` @ `8e32c0aff64c445ef1e2b87bc04408a34d68c973`,
subdirectory `skills/editing-videos/library/`, which declares the whole
library CC0 1.0 with file-by-file evidence in its `LICENSES.md` (reviewed
2026-10-04 by reading each source page):

| Source | Effects in upstream library |
|---|---:|
| Kenney (kenney.nl) — UI/interface/impact/casino/RPG/jingle packs, «License: Creative Commons CC0» on each pack page | 58 |
| OpenGameArt.org (per-file CC0 pages) | 23 effects + 15 music tracks |
| Generated for the library and dedicated to CC0 | 32 |

The per-file `origin` and `sourceUrl` fields in `catalog.json` name the
exact original source of each incorporated sound. The 15 upstream music
tracks are catalogued in `catalog.json` (`musicCatalog`) but were **not**
copied: Flow Music remains the music production route.

## Measurements

`durationSeconds`, `channels`, `sampleRate`, `lufsIntegrated` and
`truePeakDbtp` in `catalog.json` were measured locally on the incorporated
files at incorporation time (ffprobe + FFmpeg `loudnorm` analysis), except
23 very short files whose integrated loudness gates to −∞ locally; those
carry the upstream catalog value and say so in `lufsMeasurement`.
`sha256` is the hash of the incorporated file.

## Adoption

Adopt a sound by copying its file into the production workspace (the
existing workspace-files/assets capacity) and referencing the
workspace-relative path in the production's Cue Sheet. Never reference
these repository paths directly from a production.
