# Architecture

## Layers

```
app/                 routes only: composition, navigation, no business logic
  ↓
src/features/        one folder per product feature (today: the module catalogue)
  ↓
src/components/      reusable visual primitives
src/engine/          pure mathematics, no React, no React Native
src/services/        side effects: storage, device checks
src/store/           shared client state (Zustand), persisted
src/theme/           design tokens
```

The rule that keeps this clean: **the engine never imports React, and the components never import
storage.** A screen composes; a service does the side effect.

## Routing

Expo Router, file-based:

| Route | Screen |
| --- | --- |
| `/` | home: hero, figure, module list, AR status |
| `/modules/[slug]` | module detail: preview figure, objectives, AR entry |
| `/settings` | motion, guides, AR status, local data reset |
| `/ar/[scene]` | AR stage (Android) or an explanatory fallback |

`experiments.typedRoutes` is off on purpose: generated route types would make `tsc --noEmit` depend
on a build step, and a fresh clone must typecheck.

## The maths engine (`src/engine`)

* `vector3.ts` — immutable vector operations. `normalize` returns the origin for a zero vector rather
  than dividing by zero.
* `matrix.ts` — row-major 3×3 rotations and composition, `rotate(point, {x,y,z})` applies X→Y→Z.
* `polyhedra.ts` — the five Platonic solids. **Edges are derived**, not hand-written: every pair of
  vertices at the shortest pairwise distance is an edge. That keeps vertex data honest and lets a
  test assert Euler's relation `V − E + F = 2` for all five solids.
* `projection.ts` — orthographic projection (yaw then pitch) plus `fitPoints` for scaling into a
  drawing box, and SVG path builders.
* `sampling.ts` — samples a real function on an interval with exact endpoints.

The engine has no dependency on React Native, which is why it is the part covered most densely by
tests.

## State and persistence

`src/store/preferences.ts` holds the only persisted store: reduced motion, construction guides and
the last module opened. Persistence goes through Zustand's `persist` middleware, backed by
`src/services/storage/zustandStorage.ts`, which wraps a `StorageBackend`.

Two deliberate choices:

1. **A backend interface, not AsyncStorage directly.** `createMemoryBackend()` lets tests and the
   static web preview run without native modules.
2. **Persisted state is validated on read.** `mergePersistedPreferences` parses the stored payload
   with a Zod schema, field by field; a value written by an older build is ignored instead of
   crashing the first screen.

`src/services/storage/localStore.ts` is the same idea for one-off JSON documents: `readJSON` takes a
Zod schema, drops anything that no longer matches, and never throws.

## AR architecture

AR must not take the app down with it. Three pieces keep it isolated:

1. `src/ar/deviceSupport.ts` and `deviceSupport.android.ts` — the same `checkARSupport()` signature.
   Metro picks the Android file on Android; every other platform gets the honest "Android only"
   answer. Only the Android file imports ViroReact.
2. `src/ar/ARStage.tsx` / `ARStage.android.tsx` — same props, two implementations. The Android stage
   mounts `ViroARSceneNavigator`; the other one explains the requirement and offers a way back. A
   web bundle therefore never pulls the Viro native module.
3. `src/ar/scenes/PolyhedronScene.tsx` — the first AR scene. Its geometry comes from
   `src/engine/polyhedra.ts`, so the solid in the room cannot drift from the solid in the app.

Adding a scene: add an id to `ARSceneId`, add a scene component, register it in the scene switch, and
expose it from a module. Nothing else changes.

## What is deliberately absent

* No educational module logic yet (phase 02).
* No backend, no accounts, no analytics. ViroReact telemetry is switched off in `app.json`.
* No dark theme: one light identity, tokens centralised so a second one is a theme file, not a
  rewrite.


## Phase 2 layout

```
app/(tabs)/          home, explore, challenges, profile behind a custom tab bar
app/lesson/[slug]    lesson reader
app/geometry/[solid] solid reference
app/viewer3d/[scene] drag-to-turn 3D viewer
app/quiz/[id]/       instructions, play, results
src/features/curriculum/   lessons, quizzes, challenges, Zod types
src/features/progress/     selectors over the local store
src/features/quiz/         scoring and answer encoding
src/features/challenges/   the calendar-based daily challenge
src/features/geometry/     solid facts and the Euler check
```

Content is validated by Zod when it is imported, so a broken lesson or a quiz answer pointing at a
missing option fails in `npm test` rather than on a student's screen.
