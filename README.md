# Bungalow Lake City — Life by the Lake

Source edition of the browser and Apple Silicon game. The world, actors, rendering code, classroom and film tools share one JavaScript runtime. The baseline is build `07d0d7112e68`.

**This is a source checkout.** The public repository excludes the private city data, generated character meshes, large assets, local references, game saves, installed dependencies, captures, binaries and movies. It contains no video files. A full city build requires the owner's local input set.

## Discovery School proposal

The [remote agent brief](AGENT_PROMPT.md), [classroom and film plan](docs/LEARNING_PLAN.md) and [four test cases](docs/trolley-cases.json) describe the next development cycle. The baseline game does not yet include the trolley lesson.

## Start without private files

Use Node 22.12 or newer. For the pure simulation, save and facial-curve tests, run `npm test` with Node 24. For development, use `npm ci` at the root. Set `ELECTRON_SKIP_BINARY_DOWNLOAD=1` for a browser-only install. Run new lesson tests without imported assets. The original source lives under `src/`, the Three.js viewer under `vendor/viewer/src/`, the Electron shell under `desktop/`.

## Run with authorized assets

From a clean checkout, point the importer at an authorized local directory containing the relative paths listed in [the manifest](config/assets.json). Keep the path and files private. Use the root of the original game, or a private mount with only those paths. The importer checks each SHA-256 before copying, refuses symlinks or conflicting edits and never writes to the input directory.

```sh
npm ci
npm run assets:import -- "/path/to/owner-project"
npm run build:web
npm run test:full
npm run preview
```

Open http://127.0.0.1:4173/ while the server is running. Press **J** and choose **Discovery School**. On macOS, `npm run package:mac` requires ImageMagick, Electron and Apple signing tools. Use a local test profile. No packaged app is included here. Some historical tests and film scripts refer to earlier builds or unpublished footage. Run new renders in fresh takes. Never publish generated files.

## Source map

- `src/world/campus.js` builds the school and collisions. `src/world/chalk.js` implements the board.
- `src/game/life.js` routes free exploration. `src/game/day.js` and `save.js` handle active modes and validation.
- `src/actors/household.js` places the cast. `art/blender/cast.py` generates editable characters from authorized inputs.
- `src/cinema/` contains camera and performance timelines. `tools/produce.mjs` renders offline.
- `src/activities/days.js` contains illustrative legacy exercises. Do not use them as physical measurements.

Keep [the original code notice](notices/LICENSE), [performance attributions](notices/performances.txt) and [dependency notices](notices/licenses/). Adapted facial curves have separate CC BY-SA 3.0 terms. No license to unpublished assets or recorded examples is conveyed.
