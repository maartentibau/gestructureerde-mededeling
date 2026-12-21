# Animations

### Native CSS only

**Never add `@angular/animations`.** The DSL is deprecated and the package is not
installed. Never import `trigger`, `state`, `style`, `animate`, or `transition`.

For enter and leave, use the built-in **`animate.enter` / `animate.leave`** bindings
(core v22, `core.d.ts:5212`). Both a class-binding and an event-binding form exist.

```html
<div
  class="panel"
  animate.enter="panel--entering"
  animate.leave="panel--leaving"
></div>
```

Everything else is a plain CSS `transition` or `@keyframes` in the component's SCSS.

### Motion is tokenized

Durations and easings are a scale, like `--space-*`. They are **not** covered by the
one-off exemption in `styling.md`.

```scss
.panel {
  transition: opacity var(--duration-base) var(--easing-standard);
}
```

Read the available `--duration-*` and `--easing-*` tokens from `src/theme/theme.css` —
it is the source of truth for their names and values.

Use `--easing-emphasized` for elements entering or leaving, `--easing-standard`
everywhere else. **Never write a literal duration or `cubic-bezier`.**

### No view transitions

**Never add `withViewTransitions()`.**

Routes navigate instantly and show a skeleton (`routing.md`). A cross-fade on top of that
animates *into* a loading state, which reads as latency rather than polish. Same-document
browser support is also uneven — Firefox lags.

The one case that earns it is a specific shared-element transition, such as a list item
expanding into its detail view. Ask before adding it, and never enable it globally.

### Reduced motion is handled globally

`theme.css` carries a blanket `@media (prefers-reduced-motion: reduce)` override.

**Do not add per-animation reduced-motion handling.** The global rule cannot be
forgotten on a new animation; a per-animation opt-out always misses one. Durations are
near-zero rather than zero so `transitionend` and `animationend` handlers still fire.
