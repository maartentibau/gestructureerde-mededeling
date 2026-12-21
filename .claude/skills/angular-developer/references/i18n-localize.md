# i18n — `@angular/localize`

Use this path when the locale is fixed by URL path, domain, or browser setting and a
reload on switch is acceptable. If a user switches language inside the running app,
read `i18n-transloco.md` instead.

**Not enabled by default.** A new project is single-language until a second language
is real. Do not introduce translation keys speculatively — that indirection costs on
every string, forever.

**Never use a message-function library** (Paraglide and similar). `{{ m.hello() }}` is a
real function call in a binding and fights the no-method-calls rule on every line.

Preferred when there is no in-app language switch. It is genuinely better here, and
better than the Transloco path in four ways:

- **No loading state exists.** Text is compiled into the HTML, so there is no
  untranslated-key flash and no loading template to maintain.
- **Templates stay readable.** `<h1 i18n>Theme tokens demo</h1>` — you can read a
  template and know what the page says.
- **Zero runtime cost.** No library in the bundle, no fetch, no lookup.
- **Missing translations fail the build**, not the user.

```html
<h1 i18n="page title">Theme tokens demo</h1>
<button
  matIconButton
  i18n-aria-label="delete action"
  aria-label="Delete user"
></button>
```

```ts
const message = $localize`Saved ${count} users`;
```

Extract with the `extract-i18n` builder (present in `@angular/build`), then declare
locales in `angular.json`. The build emits **one output per locale**.

The cost is real and belongs in the deploy pipeline: N locales means N build outputs
and server or CDN routing per locale path. It is paid once in CI, not per string
forever.

The `t()` exception in SKILL.md's Templates rules does not apply here. There are no
translation calls in bindings at all.

---
