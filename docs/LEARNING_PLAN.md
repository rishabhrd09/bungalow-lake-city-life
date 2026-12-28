# Discovery School • The moving trolley

Implementation and production plan for Bungalow Lake City — Life by the Lake. This is proposed work. The published baseline is the existing game. The first release should make one encounter worth playing twice and worth watching without any game controls.

## What the audience sees

Ira unclips a blue strip of tape from a notebook at Villa Aurelia. Neil catches the other end before it curls. On their way past the lake, the two pass a bicycle and the camera briefly moves with it. At Discovery School, Ms Sen has a moving trolley and a small ball. The first time the ball rises, it comes right back to the launch mark. The second time the trolley speeds up. Ira has one strip of tape to mark where she thinks the ball will land.

The viewer gets a chance to predict. In the game, the trolley waits until the player places the strip or chooses to watch. The player can try again and test a different idea. The last image is a question about braking. Keep the ordinary walk, school sounds and quiet reactions. There is no delivery quest, competition, points grind or compulsory narration.

**The atmosphere belongs to Bungalow.** Keep the real city coordinates, architecture, weather, family, furnishings, camera controls and outdoor view. Use references from other games only for pedagogy and human movement. No replacement skyline, environment assets, street layout, lighting recipe, bus scene or shot recreation from another project.

## The people

Proposed casting for an older school chapter, separate from the saved ages and proportions used by existing films. Retain familiar names, family roles and identities. Use ordinary, contemporary Indian school clothes and natural variation in complexion, hair, build and facial structure.

| Person | Role and visible business |
| --- | --- |
| Neil, 14 | Aligns the trolley, predicts a central landing and revises his reasoning. Checks clearance before releasing. |
| Ira, 15 | His sister. Positions the tape, measures the offset and challenges a conclusion with a braking trial. |
| Zoya, 14 | Calls out the spacing of successive positions. Puts down her pencil to watch the launch. |
| Kabir, 16 | Checks the ruler zero. Draws the horizontal speed plot and labels units. |
| Tara, 13 | Tests a different starting speed. Compares it with the saved trial. |
| Aman, 15 | Operates slow motion. Notices the vertical velocity is zero at the top. |
| Ms Sen, adult | The single teacher. Asks a precise question, steps aside, waits, then points at the evidence. |
| Rohan, adult | Remains Neil’s older brother and a playable adult. Optional home appearance only. |

Six pupils and one teacher share the lab. Both boys and girls take active roles. Begin with the siblings and teacher, then add the other four once seating, sight lines and render cost work. Avoid cloning a face and changing the hair. Limit simultaneous speakers and busy reactions.

### Character acceptance

- Audit `art/blender/cast.py` and `art/blender/leads.py` before changing anything. The baseline cast builder uses 1.235 m for Neil, 1.32 m for Ira and 1.36 m for Zoya. Preserve original assets and old saves. Author separate, proportionally developed adolescent bodies, with correct shoulder widths, limb lengths, hand sizes, joint centres, individual silhouettes and age-appropriate faces. Refit garments, seats, eye heights and reach. Avoid scaling a child or shrinking an adult.
- Give each lead a distinct brow, eyelid fold, cheek volume, jaw and hairline. Use plausible skin roughness, restrained subsurface response, fine colour variation and soft occlusion. Inspect eye moisture, corneal reflections, pupil direction, lashes, lip seal, teeth and jaw motion in close light and shade. Use tapered hair clumps and fine edge strands with covered roots. Check for halos, rigid caps and aliasing in movement.
- Make sleeves, collars, seams, hems, shoes and bags respond to movement. Use lightweight secondary motion with collision limits. Show a bag coming off a shoulder before sitting. Preserve elbow volume, wrist twist and knuckle definition. Author grips for tape, pencil and trolley. Solve to a reachable contact, plant the fingers, carry the object, then release. Keep the pinched point within 5 mm at close range.
- Retarget authorized walk performances to each skeleton. Fit stride to speed, plant heel, transfer weight to toe and lift. Solve each stair tread, including the approach and landing. Blend hips and shoulders through turns, deceleration, sitting and standing. Aim for under 2 cm of planted-foot drift and under 1 cm of floor penetration. Test both directions on Villa Aurelia’s stairs and on the school deck.
- Use attention targets with dwell times. Eyes usually lead the head and chest. Follow the ball, marker, board or speaker. Brief eye contact when someone hands over an object is enough. No synchronized blinking or looping exchanges of glances. Breathe during pauses. Support separate eyelids, asymmetric expressions, brow, jaw, rounded vowels and closed consonants. Use only consented recordings or authored animation. Keep raw recordings private.
- Check `src/actors/{household,brothers,walk,stairs,ground,grip,eyes,focus,expressions,wardrobe,distance}` and `tools/bake-distance.mjs`. Rebuild distance meshes and verify hashes after authorized changes. Reserve full facial detail for near actors. Test seated and standing profiles at three distances in game and in a 4K still.

## Place, movement and light

1. **The route.** Use the existing path from Villa Aurelia through the real neighbourhood to Discovery School. In `src/game/life.js`, preserve **J → Discovery School**, the walk option and free walking. Offer “Walk with Ira” at home and “Try the trolley” by the bench. Allow arrival alone, departure at any time and return. Keep Rohan’s normal companion toggle intact. A player arriving as Rohan can observe or play the lab without a silent identity swap.
2. **Occupancy.** In `src/actors/household.js`, reconcile the fixed school positions with `routine()`, current player, visible companion, lesson cast and film actors. Give each person one owner and one visible body. Move along navigable paths, yield in doorways and reserve seat, standing and hand targets. Test late arrival, rain, leaving mid-lesson, saving and re-entry. Restore prior routines after the lab.
3. **The existing pavilion.** `src/world/campus.js` builds a 10 × 7 m deck centred at plan (−62.5, −145), with two worktables, eight stools, a wall board, books, sink, lamp and storm screens. World Z is the negative plan Y. Preserve the footprint and lake sight lines. Place apparatus along a 3.45 m table with a ruler, matte tray, low clear guard and a readable zero. Leave space to circulate. Make bench positions, seat heights, elbows, eye lines, prop contacts, BVH collisions, interaction anchors and cameras agree. Verify the shelter test in `vendor/viewer/src/lake-city/atmosphere.js` if the roof changes.
4. **Signs of use.** Add subtle chalk residue, dated work, paper edges, a water bottle, a half-packed bag and wear at touch points. Tie each object to an action. Keep the centre of the table clear. Separate ambient paper turns and pencil strokes by seat. Pause distracting motions during the release and numeric reveal. Let room tone and the soft tap of the catch carry the pause.
5. **Local realism pass.** Start at the bungalow steps, shaded promenade and school bench. Compare day, overcast, wet and dusk from identical cameras. Use existing water reflection, sky and shadow systems. Check that reflected objects stay attached to their banks as the camera moves. Tune roughness and filtered microdetail by surface. Use dampness outdoors, dry floors under cover, soft shadows under shoes and stool feet, believable window reflections and smooth exposure through shade. Tie canopy, individual twigs and distant grass to one wind field. Reduce high-frequency movement in the distance. Retain the city’s palette and shoreline. Profile each change before extending it citywide.
6. **Chalkboard.** Keep private free drawing and its saved stroke history in `src/world/chalk.js`. It currently uses a 960 × 400 surface and 96 strokes. Give the lesson a separate vector or resolution-aware layer for graphs, units, equations and labels that can also be composited in a clean capture. Never erase the player’s work to teach a lesson.

## First experiment • Where does the strip go?

Use a simulated, transparent, level trolley with a vertical spring release and a soft landing deck. A fixed zero mark on the deck follows the launch point. The prediction is the centre of a movable blue strip measured from this zero, positive forward. Take the centre of the ball at its release height as the datum. End the scored flight when the centre returns to that height, just touching the level catch surface. Model the later bounce or settling separately. Recess the launcher after release. Keep the trial in view and within the apparatus. Label this as an ideal simulation. Report simulator values separately from any future measured physical footage.

### Model and reference trials

The [four reference cases](trolley-cases.json) are test inputs and expected results. Keep these out of the runtime path.

Use metres and seconds internally. Display centimetres on the ruler. Set horizontal speed at release to **0.600 m/s**, upward speed **1.962 m/s**, gravity **9.81 m/s²** downward, and constant horizontal acceleration **a** starting at release. The ball initially shares the trolley’s speed. Ignore air, spin and lateral forces in flight. Show a short approach to establish that initial speed. The point on the trolley directly under the launch position is the origin at release.

```text
x_ball(t) = u t                  x_zero(t) = u t + a t² / 2
y_ball(t) = w t − g t² / 2       v_y(t)    = w − g t
d(t)      = x_ball − x_zero      = −a t² / 2
T         = 2w/g = 0.400 s       h_max     = w²/(2g) = 0.1962 m
```

| Trial | u in m/s | a in m/s² | Ball x at T | Zero x at T | Strip offset | Final trolley speed |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Steady | 0.600 | 0 | 0.240 m | 0.240 m | 0 cm | 0.600 m/s |
| Speeds up | 0.600 | +0.800 | 0.240 m | 0.304 m | −6.4 cm | 0.920 m/s |
| Brakes | 0.600 | −0.800 | 0.240 m | 0.176 m | +6.4 cm | 0.280 m/s |
| Different start | 0.900 | +0.800 | 0.360 m | 0.424 m | −6.4 cm | 1.220 m/s |

At 0.200 s, only the **vertical** speed is zero. The ball is still moving forward. In the speeding trial the signed gap is then −1.6 cm. Doubling time multiplies its magnitude by four. Do not draw a real backward force on the airborne ball. In the laboratory view show only weight in flight. In the moving view label the relative displacement and retain the same time. Distinguish this from a diagram of forces in an accelerating frame.

### What the student does

- Run the steady case. Move the blue strip by drag, touch or arrow keys. Offer front, centre and behind as a first prediction, then a signed ruler value. Hide the answer and future trace. Give an explicit “watch instead” route.
- Run the accelerating case. Freeze at the apex. Let the student select the bench view or trolley view, step, slow down and scrub. After prediction, show equal-time dots every 0.1 s, then the landing beside the original tape. Report error in centimetres. Accept a strip within 0.5 cm while showing the exact result.
- If they placed it ahead, ask them to compare the two horizontal speeds. If they chose zero, let them overlay the steady trial. If correct, change only the starting speed and ask whether the answer changes. Preserve the first prediction for comparison. No shaming or score screen.
- Let Ira measure and Neil explain. Plot horizontal velocity versus time for both objects with units, labels on lines, different dash patterns and one draggable time cursor. Shade the triangle between them. Its area is ½ × 0.400 s × 0.320 m/s = 0.064 m, the trolley’s lead. Link that positive lead to the negative strip coordinate. Show ball height versus time on a separate scale. Keep a trajectory in space distinct from a graph against time.
- Reveal the algebra one step at a time. Highlight the shared term, cancel it, substitute units and tie the answer back to the ruler. In maths mode use t, d and t² to distinguish quadratic and linear relationships. Let the student fit the slope −a/2 on d versus t². End with a braking challenge and a full-speed replay. Save the last trial and misconception locally so the next visit offers a relevant question.

## Engineering the lesson once

**Proposed files** under `src/learning/`. Keep the new model and test cases usable with Node alone. These modules are a design proposal, not existing commands.

| Component | Responsibility |
| --- | --- |
| `trolley.js` | Validated SI inputs. Pure state at any time, release, apex and first downward return events. Sample the analytic solution and independently check it by small steps. |
| `recording.js` | Immutable trial ID, version, parameter tuple, seed, units, ordered samples and exact event times. Preserve predictions and immutable comparison runs. |
| `session.js` | Idle → predict → run → inspect → derive → retry → free play. Separate story time, experiment time and wall clock. Pause and scrub move the cursor. Parameter changes create a new run. |
| `school-stage.js` | Bench transforms, trolley, markers, teacher pointing, hands, shadows and seat ownership. No new physics calculations in the renderer. Dispose everything owned by the lesson on exit. |
| `board.js` and `lesson.js` | Cues, graph scales, equations, accessible text and reveal order. Read the exact trial used by the stage. Use an uncluttered high-contrast diagram over the real apparatus when requested. |
| `src/cinema/school.js` | Shot plans, framing by orientation, actor cues, subtitle and sound events, and a deterministic mapping from edit frames to recorded time. |

Start with exact event evaluation and 240 samples/s for this small trace. A 60 Hz game view can use every fourth sample. A 24 fps real-time camera can use every tenth. For slow motion, arbitrary time or off-grid events, evaluate the model exactly or interpolate within continuous intervals. Never blend across impacts. Arbitrary frame seeking must reproduce the pose, material motion, state, ruler, voice cue and graph without requiring earlier frames. Use seeded idle curves or replayable snapshots. Avoid per-frame scene creation. A parameter change during a replay creates a new trial. The replay itself remains immutable.

In `src/game/day.js`, keep the everyday route and the existing list of active modes. Avoid enabling old assignments. Add bounded, versioned optional lesson data through `src/game/save.js` and the life validator. Accept previous saves, reject invalid values and retain chalk, festival, dinner, sports records and controls. Store only parameters, prediction, progress and results locally. Recreate samples on demand. Keep learner data out of captures and logs. Do not take synthetic readings from legacy activities in `src/activities/days.js`.

## Film direction

**Long film • 3 minutes 15 seconds • 4,680 frames at 24 fps.** Use ordinary student voices with consent or an original narrator. English captions first. Provide reviewed Hindi captions as a separate track if available. Keep sound, speech and subtitle cues on the edit clock. Preserve silence for thinking. No music is needed.

| Time | Picture, action and sound |
| --- | --- |
| 0–8 s | Macro on the strip and a real-time steady toss. Cut just before a second landing. Ira asks “Where would you put the tape if the trolley sped up?” |
| 8–24 s | Match cut to Ira peeling tape at home. Neil takes his bag. Two short moving shots connect the bungalow steps, the lake and the school. Use continuous walking in the game. |
| 24–40 s | Wide bench shows zero, ruler and direction. Teacher releases the catch. Hold three clear predictions on a still image. Leave at least four seconds with no speech. |
| 40–66 s | Align camera with the rail. Reduce background contrast locally. The ball rises and its vertical speed drops to zero. Only the weight arrow remains. Neil notices the ball still moves horizontally. |
| 66–92 s | Replay one release with fixed and moving cameras. Place time dots at the same instants in both. Let the growing difference appear before anybody explains it. |
| 92–119 s | On the board, derive flight time from the return height. Show 0.4 s. Mark the horizontal distances as 24.0 and 30.4 cm. Keep the apparatus visible. |
| 119–150 s | Kabir’s speed graph builds. Ira traces the shaded triangle. Ms Sen asks “Which part of both distances is the same?” Cancel the shared term and show the signed answer. |
| 150–177 s | Return to the exact pre-landing pose. Show the impact at full speed, then a single close slow replay with the ruler. Let a small nod or a pencil stop convey recognition. |
| 177–195 s | Change only initial speed and demonstrate the unchanged offset. Turn the acceleration arrow around. Hold the unanswered braking question as the camera returns to the real classroom. |

**Vertical film • 84 seconds • 2,016 frames at 24 fps.** Compose independently. 0–6 s show the strip and question, 6–18 s establish the steady and accelerated trials, 18–23 s wait for a choice, 23–42 s follow the two sets of time dots, 42–58 s reveal the gap, 58–70 s use the area argument, 70–79 s verify at the bench, 79–84 s ask about braking. Keep the apparatus above the graph. Reframe hands, eyes, ruler and text for a phone. Do not centre-crop the wide master.

**Production wiring.** Register separate `SchoolTrolleyWide` and `SchoolTrolleyTall` projects in `src/cinema/projects.js` with explicit fps, frames, cuts and orientation. Update the allowlist and visibility logic in `src/cinema/director.js` and dispatch in `src/cinema/stage.js`. The director hides household scenes and the lesson props during capture. Give the lesson controlled visibility across both hide calls. The stage currently sets golden light and resets weather. Preserve the chosen continuity and restore the player, cast, prop states, user interface, time, camera, weather, render size and quality after normal, cancelled and failed captures.

Use `tools/produce.mjs` with a new take identifier for each edit. Its current proof and master dimensions differ and its video output is silent. Check proof sampling for nonstandard lengths, add contact checks near release and landing, then make a separate captioned and mixed delivery from the clean picture. Render true **3840 × 2160** and **2160 × 3840** offline. Avoid upscaling. In the game keep the adaptive frame cadence in `src/game/cadence.js`. Hide debug displays, cursor, gameplay prompts, task panels and watermarks. Keep only intentional lesson graphics. Use distinct file names, record build/seed/edit/asset hashes, check free space first and avoid overwriting old takes. Keep only approved masters and small manifests after verification. Never delete the owner’s existing gallery.

## Delivery order and acceptance

| Stage | Deliverable | Evidence required to advance |
| --- | --- | --- |
| 0. Baseline | New branch, source-only tests, asset inventory and reproducible original build where authorized. | Record checkout commit, runtime, test counts and missing inputs. Capture identical baseline views of steps, promenade and class privately. |
| 1. Model | Pure experiment, four numeric cases, trial recorder, prediction and replay state. | Independent numerical integration and analytic values agree within 0.1 mm at return. Test arbitrary seek order, invariance to initial speed, reversal under braking and off-grid events. Reject impossible inputs and NaN. |
| 2. Classroom | Walk to school, enter or leave, place tape, run, scrub, change one variable, save and reload. | Play from a fresh and an old save. Reach every seat and exit. Test keyboard, mouse and touch, graph cursor, no answer before prediction, no duplicated actors and no lost drawing. |
| 3. Performance | Siblings, teacher, four peers, school action, lighting and ambience. | Review near face, eye target, gait, stair, grip, seated and pointing tests in motion, including profile and backlight. Check rain cover, reflections and collisions. |
| 4. Teaching | Wordless trial, spoken prediction, misconceptions, graph, symbolic reasoning, independent maths interaction. | Blind test with a learner or reviewer. Can they predict braking, explain the sign and read the time axis? Record observations and unresolved questions. |
| 5. Cinema | One short motion proof per orientation, then final wide and vertical takes once the scene passes. | Inspect overlapping action across cuts, exact landing, lip sync, audio headroom and captions. Use ffprobe to verify dimensions, frame rate, duration, stream layout and frame counts. Check at phone size and full resolution. |
| 6. Regression | Browser and Apple Silicon app share the same lesson. Private media delivery with replay instructions. | Run public and full tests. Compare the same 60 s walk and lesson at matching settings before and after. Record p50/p95 frame times, draw calls, memory, idle activity and hardware. Investigate over 10% p95 regression. Verify five entry/exit cycles, background throttling, free exploration and film-state restoration. Mark unavailable systems untested. |

At each stage record the commit, actual commands and results, evidence location, limitations and the next unfinished action in `PROGRESS.md`. Keep public records free of private paths and media. A model passing tests is only evidence about the model. No invented preview, performance or classroom feedback.

### After the pilot

Reuse the same lesson interface for a pendulum and a shadow measurement. For the pendulum, compare period with length, use a small-angle approximation only where declared and check how a larger initial angle changes the result. For the maths lesson, measure two shadows at the same instant on level ground, infer height using similar triangles, then check it against the scene geometry. In each episode give one student an idea worth testing, one controllable variable, one visible measurement, one graph or diagram, one equation and a new question.
