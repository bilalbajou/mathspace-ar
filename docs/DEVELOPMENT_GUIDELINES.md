# Development guidelines

## TypeScript

* `strict: true`. No `any`; use `unknown` and narrow.
* Import types with `import type`.
* The engine stays free of React and React Native imports.
* Prefer small pure functions in `src/engine` or `src/utils` and test them, instead of logic inside a
  screen.

## Commits

Conventional commits, one concern per commit:

```
feat(ar): add the polyhedron AR scene
fix(store): ignore persisted preferences from older builds
docs: describe the Windows install
```

## Branches

`main` is the deployable line. Work on `feat/<short-name>`, open a pull request, squash-merge.

## Definition of done

1. `npm run typecheck` passes.
2. `npm test` passes.
3. `npm run lint` passes.
4. New pure logic has a test in `tests/`.
5. If the change touches native config (`app.json`, plugins), the app has been rebuilt with
   `npx expo prebuild --clean --platform android` and opened on a device.

## Adding a module

1. Add an entry to `src/features/catalog/modules.ts` (the schema rejects malformed entries at import).
2. Add its figure to `src/features/catalog/ModuleFigure.tsx`.
3. Put its maths in `src/engine` with tests.
4. Add its AR scene under `src/ar/scenes` and register the id in `ARSceneId`.
5. Set `arReady: true` only when the scene actually runs on a device.

## Persistence

Any new persisted field goes through the Zod schema in `src/store/preferences.ts` and a `version`
bump in the `persist` options. Never read `AsyncStorage` from a component: go through
`src/services/storage`.

## Dependencies

Expo SDK 58 is pinned by ViroReact 3.5.x. Check `expo install --check` after any dependency change,
and never upgrade `expo` or `react-native` alone.
