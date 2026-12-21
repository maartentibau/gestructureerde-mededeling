# i18n — Transloco

Use this path when a user switches language inside the running app, with no reload.
If the locale is fixed by URL path or domain, read `i18n-localize.md` instead.

**Not enabled by default.** A new project is single-language until a second language
is real. Do not introduce translation keys speculatively — that indirection costs on
every string, forever.

**Never use a message-function library** (Paraglide and similar). `{{ m.hello() }}` is a
real function call in a binding and fights the no-method-calls rule on every line.

Use **`@jsverse/transloco`** (8.4.0 at the time of writing) only when a user switches
language inside the app. It beats ngx-translate on one feature matching `routing.md`:
**scopes**, so translation files load lazily per feature, mapping onto `loadChildren`
routes.

> Peer range is `@angular/core: ">=16.0.0"`. An open-ended range is a claim, not
> evidence of testing against 22. Verify on first use.

### Which API to use

| Form | Use when |
|---|---|
| `*transloco="let t"` | **Default.** A component with more than one label. |
| `\| transloco` pipe | A single one-off string. |
| `translateSignal()` | The value feeds TypeScript — a `computed()`, a child `input()`, a service call. |

```html
<ng-container *transloco="let t; loadingTpl: loading">
  <h1>{{ t('user.title') }}</h1>
  <p>{{ t('user.greeting', { name: userName() }) }}</p>
</ng-container>

<ng-template #loading>
  <h1>...</h1>
</ng-template>
```

```ts
// Only when the string feeds TypeScript
protected readonly greeting = translateSignal('user.greeting', { name: this.userName });
```

`translateSignal(key, params?, lang?, injector?)` returns `Signal<string>` and accepts
**signals** for key and params, so dynamic keys stay reactive. There is also
`translateObjectSignal` for nested objects. It calls `toSignal` internally, so it needs
an injection context — use a field initializer, or pass `injector`.

Prefer the directive over the pipe in a component with many labels: one directive means
one subscription, where twenty pipes mean twenty instances.

### A loading template is mandatory

Scopes load lazily, so without one the user sees raw keys — `user.title` — before the
file arrives. That is exactly the flicker this project refuses to ship.

Every `*transloco` block sets `loadingTpl`, or the component provides a default:

```ts
providers: [provideTranslocoLoadingTpl('<p>...</p>')],
```

### Why `t()` is allowed in bindings

The Templates rules in SKILL.md ban component methods in bindings because they may do
arbitrary work on every check. `t()` is a hash lookup into a loaded translation object. It computes
nothing.

This is a **named exception for `t()` only**. It does not open the rule to other
template-local functions.
