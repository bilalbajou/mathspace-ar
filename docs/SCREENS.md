# Screens, navigation and components

## Navigation map

```
/                        Welcome
├── /profile-setup       Profile setup  ──────────────►  /home
└── /home                Home  (tab)
    /explore             Explore  (tab)
    │   └── /modules/[slug]        Module detail
    │        ├── /lesson/[slug]            Lesson
    │        ├── /viewer3d/[scene]         3D viewer
    │        ├── /geometry/[solid]         Solid reference
    │        │     ├── /viewer3d/[solid]
    │        │     └── /ar/[scene]
    │        └── /ar/[scene]               AR viewer
    /challenges          Challenges  (tab)
    │   └── /quiz/[id]/instructions
    │        └── /quiz/[id]/play
    │             └── /quiz/[id]/results
    /profile             Profile  (tab)
        └── /settings    Settings (modal)
```

The four tabs live in `app/(tabs)` behind a custom tab bar. Pushed screens cover the bar and carry
their own back control, so there is always exactly one way back.

## Screen inventory

| Screen | Composition | States covered |
| --- | --- | --- |
| Welcome | Full-bleed figure, editorial heading, one action | First run, returning student |
| Profile setup | Underline field, chip groups for level, subjects and objectives | Empty, invalid name, missing level, no subject, edit of an existing profile |
| Home | Greeting and date, next lesson panel, module rows, objectives, recent lessons, sand challenge block | Nothing started, in progress, all lessons complete, no objectives, no recent lessons |
| Explore | Featured module card, compact module rows, lesson index | Chosen subjects marked, progress counts |
| Challenges | Difficulty chips, daily challenge, challenge list, results history | Filter with no match, no attempt yet, best score per quiz |
| Profile | Monogram, two real counts, per-module bars, completed lessons, preferences, reset | No profile, nothing completed, confirmation dialog |
| Module | Figure, description, progress, numbered objectives, lesson list, actions | Unknown slug (error state with a way out) |
| Lesson | Step indicator, prose, figure, takeaway, step controls | First step, middle step, last step, completed |
| Solid reference | Turnable figure, counts, Euler check, five-solid switcher | Unknown solid |
| 3D viewer | Drag surface, solid chips, auto-rotation switch, reset | Solid scene, non-solid preview |
| AR viewer | Viro AR stage on Android, explanatory panel elsewhere | Android, unsupported platform |
| Quiz instructions | Rules, best score, start | Never attempted, attempted |
| Quiz | One question, options with feedback, explanation | Unanswered, correct, wrong, last question |
| Quiz results | Score, ratio bar, question review | Perfect, partial, unanswered |
| Settings | Toggles, AR status, local data, about | Confirmation dialog |

## Component inventory

| Component | File | Notes |
| --- | --- | --- |
| `PrimaryButton` | `src/components/PrimaryButton.tsx` | Charcoal fill; disabled and loading states |
| `SecondaryButton` | `src/components/SecondaryButton.tsx` | White panel, one hairline |
| `IconButton` | `src/components/IconButton.tsx` | 44 point target, label required |
| `ModuleListItem` | `src/components/ModuleListItem.tsx` | Number, name, counts, progress |
| `LessonCard` | `src/components/LessonCard.tsx` | Minutes, difficulty, completion mark |
| `ProgressIndicator` | `src/components/ProgressIndicator.tsx` | Clamped bar, accessible value |
| `SectionHeader` | `src/components/SectionHeader.tsx` | Label plus a real action |
| `ScreenContainer` | `src/components/ScreenContainer.tsx` | Safe areas and the reading column |
| `ScreenHeader` | `src/components/ScreenHeader.tsx` | Back control and section label |
| `EmptyState` | `src/components/EmptyState.tsx` | Dashed panel, next step attached |
| `LoadingState` | `src/components/LoadingState.tsx` | Spinner with a label |
| `ErrorState` | `src/components/ErrorState.tsx` | Always offers a way out |
| `CustomTabBar` | `src/components/CustomTabBar.tsx` | Four tabs, ink dot for the active one |
| `MathematicalIllustration` | `src/components/MathematicalIllustration.tsx` | Five figures drawn from the engine |
| `Chip`, `Field`, `Tag`, `Surface`, `Hairline`, `Text`, `Button` | `src/components/` | Primitives |
| `ConfirmDialog` | `src/components/ConfirmDialog.tsx` | Works on Android and in the browser |

## Interactions worth knowing

- Every pressable does something: no decorative controls, no placeholder chevrons.
- Reset progress and reset local data both ask first, through `ConfirmDialog` (React Native's
  `Alert` has no web implementation, so a dialog keeps the button honest everywhere).
- Progress shown on the dashboard is read from the local store. Nothing is invented: a fresh
  profile shows zeroes and empty states, and the numbers only move when a lesson is finished or a
  quiz is submitted.
- The daily challenge is chosen from the calendar day, so it is the same all day and changes at
  midnight local time.
