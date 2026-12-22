# Design system

A light, academic identity: warm paper, charcoal ink, two muted accents, and space to breathe.
The tokens live in `src/theme` and are the only source of colour, type and spacing.

## Colour

| Token | Value | Use |
| --- | --- | --- |
| `warmWhite` | `#F8F9F7` | page background |
| `white` | `#FFFFFF` | panels |
| `softBlue` | `#7895AD` | accent, curves, links |
| `paleBlue` | `#E8EEF2` | muted panels |
| `sageGreen` | `#8DAA9B` | vertices, "ready" states |
| `warmSand` | `#D9BD91` | occasional highlight |
| `charcoal` | `#303B42` | text, primary buttons |
| `softGrey` | `#849098` | secondary text |

Derived neutrals (`border`, `borderStrong`, `inkFaint`, `danger`) are defined once in
`src/theme/colors.ts`. A screen uses semantic names (`colors.ink`, `colors.border`), never a hex
value.

## Type

Inter, three weights, seven sizes (`display`, `title`, `heading`, `body`, `bodyStrong`, `label`,
`caption`). Large sizes close their tracking; the small caps `label` opens it. Body copy is 15/23 —
comfortable at arm's length.

## Space and shape

Spacing scale: 4, 8, 12, 16, 24, 32, 44, 64. Radii are small: 0, 2, 4, 8 — panels are rectangles with
a 4-point corner, not pills. One hairline border (`StyleSheet.hairlineWidth`) instead of a shadow.

## Rules

**Do**

* One idea per screen, generous margins, one figure.
* Hairlines to separate rows; numbers to order lists.
* Text left-aligned, generous line height.

**Don't**

* No purple-blue gradients, neon, glassmorphism or glow.
* No decorative blobs, no meaningless charts, no emoji icons.
* No card-in-card nesting, no drop shadows, no corner radius above 8 except circular icon buttons.
* No dashboard template: this is a book with figures, not an admin panel.

## Accessibility

* Body text never below 15pt; muted grey is used for secondary text only.
* Every icon button has an `accessibilityLabel`; every control has a visible label.
* "Reduce motion" (app setting) and the system `AccessibilityInfo` setting both turn animation down.
* Contrast: charcoal on warm white ≈ 11:1; soft grey on warm white ≈ 3.6:1, so grey is never used for
  the only copy that matters.


## Phase 2 additions

- Borders: `#E7EAE8` (the brief's value), with `#CFD6D2` for a stronger rule.
- Washes derived from the palette: `sandSurface #F6EEE0` for the daily challenge only,
  `sageSurface #EDF2EE` for completion, `accentSurface` (pale blue) for quiet panels.
- `danger` is a muted terracotta, `#A0594A`; it is used for wrong answers and reset actions only.
- No shadows anywhere. Depth is a hairline and a wash.
- Radii stay at 2 and 4 points; the pill radius is reserved for the icon buttons.
- Icons come from Lucide at a 1.5 stroke, imported through `src/components/icons.tsx`, so the set
  can be swapped in one place.
- Illustrations are drawn by `MathematicalIllustration` from the maths engine: polyhedron, curve,
  vectors, transform, grid. Proportions are relative to the box, so the same figure works at 62
  points in a list row and at 220 points on the welcome screen.
- Motion: one slow turn on the hero figure and the 3D viewer, both stepped through
  `requestAnimationFrame` and both switched off by the reduce-motion preference or the system
  setting.
