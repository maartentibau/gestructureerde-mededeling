# Styling

**No Tailwind.** The official Angular skill recommends it. This project does not use it.

### Where styles live

| File | Language | Purpose |
|---|---|---|
| `@angular/material/prebuilt-themes/azure-blue.css` | CSS | The Material theme. It defines the `--mat-sys-*` properties. Never edit it. |
| `src/styles.scss` | Sass | All customization: token overrides on `:root` and the few global rules. Loaded last in `angular.json`, so `:root` wins. |
| `*.component.scss` | SCSS | Component styles. Tokens only. |

`angular.json` loads `normalize.css` first. There is no `mat.theme()` call and no
`theme.css`.

### Tokens are mandatory

- **Never a raw color.** Use `--mat-sys-*`. New colors go in `src/styles.scss` on
  `:root`.
- **Never a raw spacing value or radius.** Use `var(--space-16)` and
  `var(--mat-sys-corner-medium)`. In `--space-*`, the number in the name is the px
  you pictured; the stored value is rem, so it scales with the user's font-size
  preference.
- **Type**: `--mat-sys-<role>` for Material text (it is a full `font` shorthand),
  `--text-*` for your own components.
- **No SCSS variables. No Sass color functions.** CSS custom properties only.

One-off layout values that are not on a scale — `max-width`, `z-index`,
`font-family: monospace` — may be literal. Do not invent `--size-*` or `--z-*`
scales for them.

### Breakpoints

A media query cannot read a custom property — not ours, not Angular's. The condition
of a `@media` rule takes literals only, so the breakpoint scale is the one token set
that cannot live in `src/styles.scss`. This table is its single source of truth. Do not
define `--breakpoint-*` custom properties; they compile fine and can never be consumed.

The rungs are the `Breakpoints` of `@angular/cdk/layout`, which `ScreenService`
observes, so a media query and a component switch at the same width.

| Rung | Boundary | CDK name |
|---|---|---|
| sm | 600px | `Breakpoints.Small` |
| md | 960px | `Breakpoints.Medium` |
| lg | 1280px | `Breakpoints.Large` |
| xl | 1920px | `Breakpoints.XLarge` |

- **A media query uses only these numbers.** `min-width: 960px` and
  `max-width: 959px` are the two forms of the same boundary — the `-1` on the
  `max-width` side keeps adjacent queries from overlapping. Any other number in a
  media query is a rule violation; if the scale truly misses a rung, add it to this
  table in the same change.
- **Not every app uses every rung.** A desktop-first tool may never write a query
  below `lg`. Write a query when a real layout breaks at a real width — never
  speculatively, and never "for completeness".
- **Width first, height when height is the constraint.** These rungs are widths, and
  they silently assume portrait phones and landscape desktops. A landscape phone
  reaches `md`–`lg` widths with very little height, so a layout that must fit
  vertically — a full-viewport grid, a centred shell — earns an `orientation` or
  `max-height` query instead of a wider width rung. That is the exception, not the
  default.

### Dark mode

There is no dark mode yet. When one is added: driven by `color-scheme`, never by
per-color overrides. Every color is then a `light-dark()` pair, so flipping
`color-scheme` flips all of them at once.

```css
.dark { color-scheme: dark; }
```

Apply the class to `<html>` so overlays rendered at body level (menus, dialogs)
switch too.

### Component styles

- BEM, with SCSS nesting: `.section` / `&__title`.
- `:host { display: block; }` on layout components.

### Encapsulation

**`ViewEncapsulation.None` is banned.** It is strictly worse than `::ng-deep`: it
leaks in both directions and across the whole application. Global styles go in
`src/styles.scss`.

**Avoid `::ng-deep`.** Work this ladder in order and stop at the first step that works:

1. Override a `--mat-sys-*` token on `:host` or a wrapper class.
2. Check the **per-component** tokens — Material exposes far more than
   `--mat-sys-*` (`--mat-button-*`, `--mat-card-*`, and so on). Most "no token
   exists" claims are wrong and die here.
3. Put a scoped global rule in `src/styles.scss`. There is no encapsulation to defeat,
   so `::ng-deep` is not needed.
4. Only then `::ng-deep`.

At step 4, two rules are absolute:

```scss
:host ::ng-deep .mat-mdc-form-field-subscript-wrapper {
  // No token exists for the subscript wrapper height in Material 22.
  // Steps 1-3 checked: no --mat-form-field-* token covers it.
  min-height: 0;
}
```

- **Always prefix with `:host`.** A bare `::ng-deep` leaks into the whole
  application. This is a worse mistake than using `::ng-deep` at all.
- A comment must name what was tried. No comment, no `::ng-deep`.
