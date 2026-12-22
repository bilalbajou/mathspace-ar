# MathSpace AR

**Mathematics, made visible.**

An Android educational app that makes mathematics interactive through 3D visualisation and
augmented reality: geometry, functions, vectors and transformations.

This repository holds the **foundation** (phase 01): project setup, design system, architecture,
local persistence, the maths engine and the AR integration. The educational modules themselves
come in the next phase.

## Stack

| Layer | Choice | Version |
| --- | --- | --- |
| Runtime | React Native | 0.88.2 |
| Platform SDK | Expo (SDK 58) | ~58.1.5 |
| Language | TypeScript (strict) | ~6.0.3 |
| Routing | Expo Router | ~58.1.2 |
| AR | ViroReact (`@reactvision/react-viro`) + ARCore | ^3.5.1 |
| State | Zustand | ^5.1.1 |
| Storage | AsyncStorage | 2.2.0 |
| Validation | Zod | ^4.6.7 |
| Drawing | React Native SVG | 15.16.0 |
| Animation | Reanimated | 4.7.1 |
| Tests | Jest + jest-expo | ~58.0.18 |

No backend, no Firebase, no Unity. Everything is local-first.

### Why these exact versions

ViroReact 3.5.1 declares `expo >=58 <59`, `react-native >=0.88 <0.89` and `react >=19` as peer
dependencies, and requires the New Architecture (Fabric). Expo SDK 58 ships React Native 0.88.2 and
React 19.3.0, so SDK 58 is the only supported pairing today. **Do not bump Expo to SDK 59 until
ViroReact publishes a release that supports it.**

## Scripts

```bash
npm install          # install dependencies
npm run typecheck    # tsc --noEmit
npm test             # jest
npm run lint         # eslint (expo lint)
npm run format       # prettier --write .
npm run doctor       # expo-doctor
npm start            # Metro, for a development build
npm run android      # expo run:android (needs the Android SDK)
npm run web          # browser preview (no AR)
```

## Structure

```
app/            Expo Router routes (home, module detail, settings, AR)
src/ar/         AR architecture: support check, stage, Viro scenes
src/components/ Design-system primitives (Text, Button, Surface, icons…)
src/constants/  App metadata and the pinned stack
src/engine/     Mathematics: vectors, matrices, polyhedra, projection, sampling
src/features/   Product features (module catalogue and its views)
src/hooks/      Cross-cutting hooks (AR support, reduced motion)
src/services/   Storage: key/value backend, validated JSON, reset
src/store/      Zustand stores, persisted and schema-validated
src/theme/      Design tokens and the theme provider
src/types/      Shared types
src/utils/      Small pure helpers
docs/           Architecture, installation, design system, guidelines
tests/          Jest suites
```

## Validation

The four commands the brief asks for are `npm install`, `npx expo-doctor`, `npx tsc --noEmit` and
`npm test`. Run them on your machine before trusting this tree: the environment this repository was
prepared in could not finish `npm install` (the install was killed by the command time limit several
times), so **none of the four has been executed here**. That is stated plainly rather than claimed
as passing.

An Android build has never been compiled for this repository: there is no Android SDK in the build
environment. `npx expo prebuild` and a first `npm run android` on a machine with the SDK is the next
real check, and it is also the first time ViroReact's native side is compiled.

## Licence

None yet. Add one before making the repository public if you want others to reuse the code.
