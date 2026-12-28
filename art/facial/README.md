# Expression fitting

Recorded motion is adapted from [Smiling](https://commons.wikimedia.org/wiki/File:20140529_-_Smiling.webm) and [Blinking](https://commons.wikimedia.org/wiki/File:20140529_-_Blinking.webm) by Clément Bucco-Lechat (2014), [CC BY-SA 3.0 Unported](https://creativecommons.org/licenses/by-sa/3.0/). The measured and normalized curves are shared under that license. See [the changes and credits](../../notices/performances.txt).

From the project root, run `node tools/face-fit.mjs` to regenerate the normalized curves from the two stored measurements. They can be used offline. Both inputs contain ordered channels and a 10,000-unit scale at 30 fps. A coefficient of zero is neutral. The runtime motion file uses a 1,000-unit scale. The smile is filtered before fitting to the two faces. For each separate eyelid, the six blinks are calibrated from open to closed. Their original intervals are discarded.

## Repeating the markerless capture

The development environment was Python 3.11 on Apple Silicon with MediaPipe 0.10.21. Temporary inputs are outside the shipping folders. Download the original WebM files from the two source pages to tmp/smiling.webm and tmp/blinking.webm. Use [Face Landmarker float16 v1](https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task) as tmp/face_landmarker.task. Its SHA-256 is 64184e229b263107bc2b804c6625db1341ff2bb731874b0bcc2fe6544e0bc9ff. The tracker checks the original hashes before processing. A Mac graphics context is needed for the tracking step.

```sh
/opt/homebrew/bin/python3.11 -m venv tmp/facetrack
tmp/facetrack/bin/python -m pip install --only-binary=:all: -r art/facial/requirements-macos.txt
MPLCONFIGDIR="$PWD/tmp/matplotlib" tmp/facetrack/bin/python tools/face-track.py
node tools/face-fit.mjs
node --test tests/face-mocap.test.mjs
```

The game does not record from a webcam. See the [build notes](../../README.md) for packaging and testing.
