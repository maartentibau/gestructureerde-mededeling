# Accessibility

### Material first

Material components are already accessible. Never hand-roll a widget Material ships.

When Material lacks a pattern — combobox, tree, listbox — use **`@angular/aria`**, the
official headless package (Accordion, Listbox, Combobox, Menu, Tabs, Toolbar, Tree,
Grid). **Check `app/package.json` before you use it**; add it with pnpm if it is absent.

> Unverified: `@angular/aria`'s API was never checked against source the way the rest of
> this file was. Read its typings in `node_modules` before generating code against it.

Never build ARIA roles and keyboard handling by hand. Keyboard interaction for a
combobox or tree is where hand-rolled widgets reliably fail. `@angular/cdk/a11y`
(`FocusKeyManager`, `FocusTrap`) is for composing behaviour, not for replacing a
known pattern.

### Binding rule: reachable by role

**Every interactive element must be reachable by role and accessible name.**

This is not advice. The tests in `references/testing.md` query by role and accessible
name, so an element that fails this is literally untestable. If you cannot write the locator, the markup is
wrong — fix the markup, never the locator.

```ts
screen.getByRole('button', { name: 'Save' });   // must work
```

### Icons

- **Decorative icons need `aria-hidden="true"`.** Without it a screen reader announces
  the ligature text, for example "palette". This is the most common Material a11y
  defect.
- **Icon-only buttons need `aria-label`.**

```html
<mat-icon aria-hidden="true">palette</mat-icon>

<button
  matIconButton
  type="button"
  aria-label="Delete user"
>
  <mat-icon aria-hidden="true">delete</mat-icon>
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
