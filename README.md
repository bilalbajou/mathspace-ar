# MathSpace AR

**Mathematics, made visible.**

An Android educational app that makes mathematics interactive through 3D visualisations and
augmented reality. Geometry, functions, vectors and transformations, rendered from a real maths
engine rather than from pictures.

- Platform: Android (ARCore through ViroReact). Everywhere else the app keeps its 3D previews.
- No backend. No account. Everything is stored on the device.
- Expo SDK 58 · React Native 0.88 · React 19 · TypeScript strict.

## What is in the app

Six lessons, five quizzes, five solids, one turnable 3D viewer and one AR stage.

| Screen | Route | What it does |
| --- | --- | --- |
| Welcome | `/` | Brand, illustration, start (or continue as the saved student) |
| Profile setup | `/profile-setup` | Name, level, subjects, objectives; saved locally |
| Home | `/home` | Greeting, next lesson, modules, objectives, recent lessons, daily challenge |
| Explore | `/explore` | Four modules with figures, difficulty and lesson counts |
| Challenges | `/challenges` | Difficulty filter, daily challenge, challenge list, score history |
| Profile | `/profile` | Identity, real counts, per-module progress, preferences, reset |
| Module | `/modules/[slug]` | Description, objectives, lessons, 3D and AR entries |
| Lesson | `/lesson/[slug]` | Step-by-step reading with figures, progress and completion |
| Solid reference | `/geometry/[solid]` | V, E, F and the Euler check for each Platonic solid |
| 3D viewer | `/viewer3d/[scene]` | Drag to turn any of the five solids; auto-rotation |
| AR viewer | `/ar/[scene]` | ARCore scene on Android, an honest fallback elsewhere |
| Quiz instructions | `/quiz/[id]/instructions` | Rules and best score before starting |
| Quiz | `/quiz/[id]/play` | One question at a time, explanation after each answer |
| Quiz results | `/quiz/[id]/results` | Score, question-by-question review, retry |
| Settings | `/settings` | Reduce motion, construction guides, AR status, local data, about |

`docs/SCREENS.md` holds the full navigation map and the component inventory.

## Getting started

```bash
npm install
npx tsc --noEmit
npm test
npm start          # then press "a" for Android
npm run web        # browser preview, used for the screenshots
```

AR needs a physical Android device with ARCore. The 3D viewer, the lessons and the quizzes work
everywhere.

### AR needs a development build

`@reactvision/react-viro` is a native module and has no JavaScript fallback. Without the Viro
binaries its JS finds no `NativeModules.VRTMaterialManager`, so the AR view cannot start. Expo Go
and the web preview are exactly that case.

The app therefore loads ViroReact only when a screen needs it, inside a `try`/`catch`, and checks
the native modules before rendering anything. A build without them says so instead of crashing:
Settings shows `Not in this build` with the reason, and the AR screen explains that AR needs a
development build, then sends the student back to the module.

To get a build that can run AR:

```bash
npx expo prebuild --platform android   # applies the @reactvision/react-viro plugin from app.json
npm run android                        # expo run:android: compiles and installs the development build
```

The plugin entry already in `app.json` is what puts the native modules into the Android project:
`android.xRMode: "AR"`, `provider: "none"`, `telemetry: false`. ViroReact 3.5.1 declares
`expo >=58 <59`, `react-native >=0.88 <0.89` and `react >=19` as peer dependencies, and needs the
New Architecture, which `app.json` already turns on with `newArchEnabled: true`. Nothing else in
the app needs the native build.

## Architecture

```
app/                    Expo Router routes (one file per screen)
src/components/         Reusable UI: buttons, cards, states, tab bar, illustrations
src/features/           Curriculum, progress selectors, quiz scoring, geometry, daily challenge
src/engine/             Pure maths: vectors, matrices, polyhedra, projection, sampling
src/store/              Zustand stores (learner profile and progress, reading preferences)
src/services/           AsyncStorage backend, validated JSON store, reset
src/theme/              Colour, spacing, radius and type tokens
src/ar/                 Platform-split AR stage (Viro on Android, fallback elsewhere)
tests/                  Jest tests for the engine, curriculum, store and selectors
```

The maths engine has no React in it, so a figure and the numbers behind it cannot disagree: the
counts printed on a lesson come from the same vertices the screen draws.

## Validation

Run on 22 and 23 December 2026, in a Linux container:

- `npx tsc --noEmit`: clean, TypeScript strict.
- `npm test`: 21 suites, 187 tests passing (170 before the AR and engine fixes, 17 added for the
  lazy Viro loader, the AR support answers and the comparison helpers).
- `npx expo export --platform web`: succeeds; every route is rendered and reachable.
- `npx expo export --platform android --no-bytecode`: succeeds; one 6.4 MB bundle.
- The engine's import graph has no cycle: the same walk reports exactly one cycle
  (`numeric -> validation -> numeric`) on the commit before the fix and none after it.

Not verified here, and worth knowing:

- No Android build was produced and nothing ran on a device. ARCore, ViroReact and the native
  modules are untested on hardware; the "AR needs a development build" path is covered by tests,
  not by a phone.
- `npm install` in this container was slow enough to need `--ignore-scripts` and a long timeout.
  The published ViroReact tarball carries no `postinstall` script; its `prepare` script only runs
  when the package is installed from git. Run `npx expo-doctor` on your machine after installing.

## Licence

No licence has been chosen yet. Pick one before making the repository public.
