# Accessibility

### Material first

Material components are already accessible. Never hand-roll a widget Material ships.

When Material lacks a pattern — combobox, tree, listbox — use **`@angular/aria`**, the
official headless package (Accordion, Listbox, Combobox, Menu, Tabs, Toolbar, Tree,
Grid). **Check `package.json` before you use it**; add it with pnpm if it is absent.

> Unverified: `@angular/aria`'s API was never checked against source the way the rest of
> this file was. Read its typings in `node_modules` before generating code against it.

Never build ARIA roles and keyboard handling by hand. Keyboard interaction for a
combobox or tree is where hand-rolled widgets reliably fail. `@angular/cdk/a11y`
(`FocusKeyManager`, `FocusTrap`) is for composing behaviour, not for replacing a
known pattern.

### Binding rule: reachable by role

**Every interactive element must be reachable by role and accessible name.**

This is not advice. The tests in `references/testing.md` query by role and accessible
name, so an element that fails this is literally untestable. If you cannot write the query, the markup is
wrong — fix the markup, never the query.

```ts
screen.getByRole('button', { name: 'Save' });   // must work
```

### Icons

Icons are FontAwesome, through `<fa-icon>` from `@fortawesome/angular-fontawesome`.
There is no `<mat-icon>`.

- **Decorative icons stay hidden.** `fontawesome-svg-core` sets `aria-hidden="true"` on
  the SVG when the icon has no `title` and no `aria-label`. Never give a decorative
  icon either.
- **Icon-only buttons need `aria-label`.** A `title` alone is not a reliable
  accessible name.

```html
<fa-icon [icon]="['fas', 'star']" />

<button
  mat-icon-button
  type="button"
  aria-label="Kopieer mededeling"
>
  <fa-icon [icon]="['fas', 'money-check']" />
</button>
```

### Contrast is structural

**Never mix token pairs.** `--mat-sys-primary` always with `--mat-sys-on-primary`,
`--mat-sys-surface` with `--mat-sys-on-surface`.

Material 3 guarantees contrast *within* a pair and nowhere else. Pairing correctly
makes contrast a property of the token system instead of a review checklist item.

### Focus

**Never remove focus outlines.** Restyle with `:focus-visible` if the default is ugly.

**Move focus to the `<h1>` on every navigation.** Routes are instant and there are no
resolvers, so without this, focus stays on the old link and a screen reader announces
nothing.

Every routed page has exactly one `<h1>`, carrying `tabindex="-1"` so it can receive
programmatic focus. `tabindex="-1"` does not add it to the tab order.

Router events are RxJS, and components may not hold RxJS (SKILL.md, State and reactivity). So this lives in
`app.config.ts`, which is an injection context:

```ts
provideAppInitializer(() => {
  const router = inject(Router);
  const document = inject(DOCUMENT);

  router.events.pipe(filter((event) => event instanceof NavigationEnd)).subscribe(() => {
    document.querySelector<HTMLElement>('h1')?.focus();
  });
}),
```

`:focus-visible` does not match programmatic focus on a non-interactive element, so
the heading takes focus without drawing an outline. No extra styling needed.

### Headings

One `<h1>` per routed page. Never skip a level. Landmarks are real elements — `<main>`,
`<nav>`, `<section>` — not `role` attributes on `<div>`.

### Async state must be announced

`rxResource` state changes are silent to a screen reader. A skeleton appearing and
filling is a purely visual event.

Announce loading and error transitions with `LiveAnnouncer` from `@angular/cdk/a11y`,
or bind an `aria-live="polite"` region to the resource's status.
