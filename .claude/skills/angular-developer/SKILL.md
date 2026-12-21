---
name: angular-developer
description: Use when writing or changing any code in this Angular project — components, services, state, templates, forms, routes, styles, tests, or accessibility. Also use for questions about how this project structures features, names files, or handles reactivity, even when the user does not say "Angular". Contains house rules that override the default Angular style guide, plus verified corrections for Angular 22 APIs that older training data gets wrong.
---

# Angular house rules

Target: **Angular 22, zoneless, pnpm**.

These rules are deliberate. Where they disagree with the Angular style guide or the
official `angular-developer` skill, **these rules win**. Do not "correct" them.

## Load the right reference

Read the matching file **before** writing that kind of code. Do not work from memory —
these files contain corrections to APIs that changed recently.

| Read | When |
|---|---|
| `references/forms.md` | Building or changing any form |
| `references/testing.md` | Writing or changing a spec |
| `references/styling.md` | Touching any `.scss` or `theme.css` |
| `references/routing.md` | Adding or changing a route, guard, or lazy chunk |
| `references/accessibility.md` | Custom widgets, focus, ARIA, icons, contrast |
| `references/errors.md` | Interceptors, HTTP errors, `ErrorHandler` |
| `references/animations.md` | Any transition, keyframe, or motion |
| `references/i18n-localize.md` | Multilingual, locale fixed by URL path or domain (reload on switch) |
| `references/i18n-transloco.md` | Multilingual, user switches language in-app with no reload |

i18n is **opt-in and off by default** — a project stays single-language until a second
language is real. When it is needed, ask the user which of the two applies before
loading either file. The paths share no code, so choosing wrong is expensive to undo.

## Version stamp

Every API fact was verified against: `@angular/core` 22.2.0, `@angular/material` 22.2.0,
`@angular/cli` 22.2.0, `typescript` 6.0.3, `vitest` 5.0.1, `vitest-browser-angular` 0.5.1.

**Check the installed version first: read `app/node_modules/@angular/core/package.json`.**
(In the template, `app/package.json` says `latest`; in a created project it holds exact
pins written at creation. `node_modules` is the truth either way.)
If the major version is above 22, re-verify API details against `node_modules` before
generating code, and say so rather than guessing. Style and architecture rules do not
expire; API details do.

## Gotchas

Older training data gets all of these wrong. They are stated here, not only in the
reference files, because a wrong key compiles into confident broken code.

| Wrong | Correct | Where |
|---|---|---|
| `resource({ loader })` | `rxResource({ stream })` | state-services |
| `rxResource({ request })` | `rxResource({ params })` | state-services |
| `[control]` | `[formField]` | signal forms |
| `ChangeDetectionStrategy.Default` | renamed to `.Eager` in v22 | never set it at all |
| `@Injectable({ providedIn: 'root' })` | `@Service()` | v22 decorator |
| `*ngIf` / `*ngFor` / `trackBy` | `@if` / `@for` / `track` | templates |
| `ngClass` / `ngStyle` | `[class.x]` / `[style.x.px]` | banned outright |

Also: OnPush is the **default** in v22 — never write a `changeDetection` property.
Signal forms are stable and import from `@angular/forms/signals`, a separate entry point.

---

## 1. Project layout

- The application lives in `app/`, not the repository root. Run every `ng`, `pnpm`,
  and build command from `app/`.
- Use **pnpm**. Never `npm`, `npx` or `yarn`; use `pnpm dlx` for a one-off tool.
  `devEngines.packageManager` in `package.json` makes npm refuse to run (`EBADDEVENGINES`).
- After you generate or change code, run `pnpm build` from `app/` and fix all errors
  before reporting the work as done.
- Do not hand-format. Prettier owns formatting: 120 columns, single quotes, one
  attribute per line, trailing commas.

### Fix first, then verify

Two scripts write, two scripts only report. Run them in that order, from `app/`:

| Order | Command | Does |
|---|---|---|
| 1 | `pnpm lint` | Fixes what it can. `--fix` is already in the script. |
| 2 | `pnpm format` | Rewrites the files Prettier owns. |
| 3 | `pnpm lint:ci` | Reports only. Must be clean. |
| 4 | `pnpm format:check` | Reports only. Must be clean. |
| 5 | `pnpm test` | Takes no `--run` flag. It runs once and exits. |
| 6 | `pnpm build` | |

Running a checker first only tells you to run the fixer. That wastes a turn.

**A reviewer runs steps 3 to 6 and never steps 1 and 2.** A reviewer who runs the
fixer repairs the tree and then cannot tell whether the author left it clean.

### Folder structure

```
src/
  main.ts  index.html  styles.scss
  theme/theme.css

  app/
    app.component.ts|html|scss
    app.config.ts
    app.routes.ts

    core/                              cross-cutting, app lifetime
      auth.interceptor.ts
      global-error.handler.ts

    features/
      user/
        user.routes.ts
        user.component.ts|html|scss    entry component — OPTIONAL, see below
        data/
          user.model.ts
          user.fake.ts
          user.schema.ts
          user-data.service.ts
          user-state.service.ts
          user-state.service.spec.ts
        pages/
          user-list/
            user-list.component.ts|html|scss
            user-list.component.spec.ts
            user-row/
              user-row.component.ts|html|scss
          user-detail/
            user-detail.component.ts|html|scss
        ui/                            only once a second page needs it
          user-avatar/
            user-avatar.component.ts|html|scss

    ui/                                shared across features
      confirm-dialog/
        confirm-dialog.component.ts|html|scss

    testing/
      locators.ts
```

**`data/`** holds the two-layer facade — model, schema, data-service, state-service.
This is not type-grouping; it is the architectural seam the codebase is built on.

**`pages/`** has one folder per route in the feature's `.routes.ts`.

**`ui/` always uses one subfolder per component**, at both feature and app level.
Never loose component files directly in a `ui/` folder.

**The entry component is optional.** Include `user.component.*` only when there is a
real shell — a layout, tab bar, or shared header. When pages are siblings with nothing
in common, omit it and point `user.routes.ts` straight at the pages. Never create an
empty pass-through holding only a `<router-outlet>`.

### Where a component lives

**A component used by exactly one page lives in its own subfolder of that page's
folder.** The page component itself stays loose at the root of its folder; every part it
is split into gets a subfolder, exactly as in `ui/`. There is no `ui/` folder inside a
page folder.

Promote only when reuse is real:

```
pages/<page>/  ->  features/<feature>/ui/  ->  app/ui/
   one page            two pages in the feature      two features
```

### Hard rules

- **No barrel files.** No `index.ts`, anywhere. With `loadChildren` per feature, a
  barrel can pull a whole feature into one chunk and undo code splitting. It also
  invites circular imports. Direct imports only.
- **Specs are colocated**, next to the file they test. Never a mirrored `test/` tree.
- **Never group by type.** No `components/`, `services/`, or `models/` folders at any
  level. `data/` is the one exception, and it is a boundary, not a file category.

### Scaffolding

Do not add scaffolding of your own. Speculative structure is why i18n is opt-in and why
resolvers are banned.

---

## 2. Component anatomy

### Files

Every component is three files. Never inline a template or styles.

```
user-list.component.ts     -> UserListComponent
user-list.component.html
user-list.component.scss
```

- Keep the `Component` class suffix and the `.component.ts` file suffix. This is the
  older style guide, kept on purpose. Ignore the new suffix-free convention.
- Selector prefix: the `prefix` in `angular.json`, set once at project creation.
- Use `templateUrl` and `styleUrl` (singular).
- **Never write a `changeDetection` property.** v22 defaults to `OnPush`. Only set
  `ChangeDetectionStrategy.Eager` if a component truly needs the old behaviour, with a
  comment saying why.

### Member order

Fixed. Sources come before derived state.

```ts
export class UserListComponent {
  // 1. inject() — always `readonly #`
  readonly #userState = inject(UserStateService);

  // 2. input() / input.required()
  readonly userId = input.required<string>();

  // 3. model()
  readonly query = model('');

  // 4. output()
  readonly selected = output<User>();

  // 5. signal() — local writable state
  protected readonly isExpanded = signal(false);

  // 6. linkedSignal()
  // 7. computed() — derived state
  protected readonly title = computed(() => `${this.users().length} users`);

  // 8. rxResource() — state-services only, never components
  // 9. constructor — only if an effect() is unavoidable
  // 10. methods — protected first, then #private
  protected toggle(): void { ... }
}
```

- **No view or content queries.** No `viewChild()`, no `contentChild()`.
- **No lifecycle hooks.** No `ngOnInit`, no `ngOnDestroy`. For teardown use
  `inject(DestroyRef).onDestroy(...)` in slot 1 — it works in a field initializer.
- Anything the template reads: `protected readonly`.
- Use `inject()`. Never a constructor parameter.

### Visibility

**The `private` keyword is never used in this codebase.** Three forms, no overlap:

| Form | Meaning |
|---|---|
| `readonly #x` | Private — fields **and** methods |
| `protected readonly x` | Read by the template |
| `readonly x` | Public API |

- **`#` is enforced at runtime.** `private` is erased at compile time and is only a
  suggestion to a JavaScript caller. The guarantee in the Services section — every write to a piece
  of state is findable in one service — only holds with `#`.
- **`#` is always paired with `readonly`** on fields. A private field is never
  reassigned; mutable state lives inside the signal, so the field itself is fixed.
- **Private methods use `#` too**: `#recalculate(): void`. `tsconfig` targets ES2024, so
  these compile natively with no downlevel cost.
- Never use an `_` prefix for anything.

Never spy on or stub a `#` method in a test. That couples the test to the
implementation. Test through the public API.

### Comments

**The default is no comment.** First make the code say it: a better name, a smaller
function, a clearer shape. A comment that explains unclear code hides the problem
instead of fixing it. What remains is a constraint the code cannot show however it is
written — a cross-file coupling, a platform pitfall, a why that would otherwise be
lost. Explain **why**, never what.

- **As short as the fact allows.** Most constraints fit in one or two lines. A longer
  comment is allowed when the constraint truly needs the room — that case is rare,
  and "felt worth explaining" alone is not it.
- **State the fact, plainly.** No metaphor, no rhetoric, no selling the decision.
  "A choice that dies with the session is no memory of a choice at all" is an essay;
  "one year, so the choice outlives the browser session" is a comment.
- **Cite the rule files at most once per file**, on the declaration that implements
  the rule. Cite by anchor, for example `docs/domain.md#the-online-app`, never by a
  section number. Every other member inherits that context; do not repeat it.
- **A label comment is never worth its line, even as the only comment in the file.**
  A label restates the declaration or adds only a doc pointer:
  `/** What the visitor of docs/domain.md#the-online-app may see. */` on a
  self-describing `Access` enum says nothing the names do not. A rule citation
  earns its place only attached to a real constraint ("`create`, never `set`, so a
  second run cannot overwrite").
- **The cover test.** Cover the comment and reread the code. If the reader loses no
  decision, delete the comment. Reviewers send back any comment that fails this.
- **Density is a defect on its own.** When most members carry a comment, the file is
  wrong even if every single comment passes the why-test. Judge the file, not each
  comment alone.
- **Specs get fewer still.** The test name carries the why. A comment in a spec is
  only for a non-obvious trick in the setup.

Good — the mechanism is not visible from the code:

```ts
/**
 * Toggles the `.dark` class on <html>. theme.css sets `color-scheme: dark` for
 * `.dark`, which flips every `light-dark(...)` value — no per-color work needed.
 */
```

Delete comments like these. They restate the line, or explain standard platform
behaviour a reader already knows:

```ts
/** The user's name. */
readonly name = input.required<string>();
```

```html
<!-- tabindex="-1" makes the heading focusable programmatically. -->
```

This applies to templates and SCSS too. A member with an obvious name and type needs no
JSDoc.

### TypeScript style

- Inline type imports: `import { type MatSlideToggleChange, MatSlideToggleModule } from '...'`
- Suffix form for assertions: `[4, 8, 12] as const`. The prefix form `<const>x` fails
  under `erasableSyntaxOnly`.
- The `imports` array is ordered by ESLint. Do not order it by hand.

---

## 3. TypeScript conventions

Foundational, and they apply to every file — not just components.

### Types, never interfaces

Use `type` for every data shape. The one exception: augmenting a third-party or
Angular declaration needs `interface` (declaration merging). That is the only place
`interface` may appear.

Why: `type` composes (unions, intersections, mapped and conditional types) and cannot
be silently reopened by declaration merging, so a type means exactly what its file says.

### Object enums, never `enum`

Native `enum` is banned — it emits runtime code, is not tree-shakeable, and `const enum`
breaks under `isolatedModules` (which is on). Use a const object plus a same-named type:

```ts
// animal.enum.ts
export const Animal = {
  DOG: 'DOG',
  CAT: 'CAT',
  ZEBRA: 'ZEBRA',
} as const;

export type Animal = (typeof Animal)[keyof typeof Animal];
```

- **Same name for the const and the type is correct and intended.** Values and types
  are separate namespaces, so both `Animal`s coexist — exactly how a native enum
  behaves. `import { Animal }` brings in both.
- `Animal` is a **value**. Import it plainly: `import { Animal } from './animal.enum'`.
  Never `import { type Animal }` when you need the value side.
- Always its own file, suffix **`.enum.ts`**.

### File suffixes for shapes

| Suffix | Holds | Paired fake? |
|---|---|---|
| `.model.ts` | a domain entity — crosses the data-service boundary (fetched, persisted, faked) | **yes, mandatory** |
| `.type.ts` | any other alias — unions, prop bags, utility types | no |
| `.enum.ts` | one object enum | no |

If it represents real data that crosses the data boundary, it is a model. Otherwise a
type.

### Helpers: module functions, below the class

A helper that reads injected state is a `#` method. A helper that does not is a module
function — do not pull it into the class to gain a `this` it never uses.

**The exported class comes first in the file.** Constants stay above the class; helper
function declarations go below it. Function declarations hoist and nothing runs at
module evaluation, so a field initializer like `signal(resolveToday())` finds them.

### Every model has a fake

A `.model.ts` always ships a paired `.fake.ts` beside it in `data/`:

```ts
// user.fake.ts
import { User } from './user.model';

export function fakeUser(overrides: Partial<User> = {}): User {
  return {
    firstName: 'John',
    lastName: 'Doe',
    userName: 'Buzz Lightyear',
    ...overrides,
  };
}
```

- Function `fake<ModelName>`, file `<model>.fake.ts`.
- Takes `Partial<Model>` overrides, spread **last**, so a caller changes only what its
  test cares about.
- **Fakes are test-only. App code must never import a `.fake.ts`.** The state-service
  and component tests are built from these.

---

## 4. Templates

### No method calls in bindings

Banned in `{{ }}`, `[x]`, `@if`, and `@for`. They run on every check. Use `computed()`.

The ban is on **component methods**. These are not methods and are all correct:

- **Signal reads.** `{{ users() }}`, `@if (isLoading())`. The required style, not an
  exception.
- **Event handlers.** `(click)="save()"`.
- **`track`.** `track trackUser(user)` is legal for composite keys.
- **`t()` from `*transloco="let t"`.** See `references/i18n-transloco.md`.

The rule stops *recomputation* on every check. A signal read is a cached value and
`t()` is a hash lookup. A component method may do arbitrary work.

### `@for` and `track`

`track` is mandatory — the compiler errors without it. It is `track`, not `trackBy`.

**Never track an object identity from a derived array. Always track a stable id.** A
`computed()` that maps an array builds new objects on every recompute, so `track row`
tears down and rebuilds the whole list: flicker, lost focus, restarted animations.

```html
@for (user of users(); track user.id) { ... }   <!-- correct -->
@for (row of rows(); track row) { ... }         <!-- flicker -->
```

### Row logic inside `@for`

You cannot make a `computed()` per item. **Default to a child component** taking
`input.required<User>()` with its own `computed()`. It recomputes per row and the object
identity stays stable, so OnPush children stay quiet.

Only for a short, static list with no child component, precompute a view-ready array in
the state-service instead.

### Other template rules

- **Never `ngClass`. Never `ngStyle`.** Use `[class.is-active]` and `[style.width.px]`.
- `@let` is allowed where it makes a template clearer.
- Control flow is `@if` / `@for` / `@switch`. Never `*ngIf` or `*ngFor`.

### Self-closing tags: yes in a component template, never in `index.html`

Two parsers read the markup of this project, and they disagree.

| File | Read by | Self-closing |
|---|---|---|
| `*.component.html` | The Angular compiler | **Use it.** `<dow-user-row />` |
| `src/index.html` | The browser | **Never.** `<dow-root></dow-root>` |

HTML5 has no self-closing syntax for an element that is not a void element. The
browser drops the slash and leaves the tag open, so every later sibling becomes a
child. In `src/index.html` that puts the injected `main.js` script inside the root
element that Angular takes over on bootstrap.

Proved in Chromium. `<dow-root /><script id="after"></script>` parses to:

```html
<dow-root><script id="after"></script></dow-root>
```

So `src/index.html` keeps an open tag and a close tag. This is not a leftover to tidy.

---

## 5. State and reactivity

- `computed()` derives state. **`effect()` never derives state.**
- `effect()` is allowed only for: writing to `localStorage`, logging, and driving a
  non-Angular library. **Never write to a signal inside an effect.**
- Components hold signals. Components never hold RxJS.

### RxJS boundary

RxJS belongs in services only, and only where it earns its place: HTTP, WebSocket
streams, debounced search. Convert at the service boundary with `toSignal()` or
`rxResource()`. What leaves a service is always a signal.

---

## 6. Services — the two-layer facade

**Every feature gets both layers. No exceptions.**

- **Data-service** — owns `HttpClient`. GET, POST, PUT, DELETE. Returns Observables.
  Holds no state. Maps `HttpErrorResponse` to domain errors (`references/errors.md`).
- **State-service** — owns the state. Wraps the data-service with `rxResource()` and
  `toSignal()`. Exposes signals only.
- **Component** — injects the state-service. Never the data-service. Never `HttpClient`.

### State is written by its owner only

**A state-service never exposes a writable signal.** Keep the `WritableSignal` private
and publish a read-only view.

```ts
@Service()
export class AuthStateService {
  readonly #token = signal<string | null>(null);

  readonly token = this.#token.asReadonly();

  readonly isAuthenticated = computed(() => this.#token() !== null);

  setToken(token: string): void {
    this.#token.set(token);
  }
}
```

- State changes through named methods — `setToken`, `clear`, `select`. A component
  calling `state.token.set(...)` must be impossible, not merely discouraged.
- `computed()` is already read-only. Never wrap it.
- `rxResource()` returns a `ResourceRef`, read-only for `value()`. Expose it directly.

A reader must be able to find every write to a piece of state by searching one service.

### Provider scope

```ts
@Service()                          // app singleton — auth, theme, feature flags,
                                    // and every data-service (they are stateless)

@Service({ autoProvided: false })   // provided on a route — every feature state-service
```

Feature state-services must be route-provided. A root-provided one is never destroyed,
so navigating `/users/1` -> `/users/2` shows user 1 for a frame before it flips.

### `rxResource`

Use `rxResource`, not `resource` — the data-service returns Observables, so `resource`
would need `firstValueFrom()`.

```ts
readonly #userData = inject(UserDataService);

readonly #selectedId = signal<string | null>(null);

readonly selectedId = this.#selectedId.asReadonly();

select(id: string): void {
  this.#selectedId.set(id);
}

readonly #userResource = rxResource({
  params: () => ({ id: this.#selectedId() }),
  stream: ({ params }) => this.#userData.getUser(params.id),
  defaultValue: null,
});
```

- The loader key is **`stream:`**, the request key is **`params:`**. See Gotchas.
- Without `defaultValue` the type is `ResourceRef<T | undefined>`.
- If `params()` returns `undefined` the resource stays idle. That is how you gate a call.
- It gives `value()`, `isLoading()`, `error()`, `reload()`. Never hand-roll those.

---

## 7. Test-driven, in small increments

Tests come first. Always. Read `references/testing.md` before writing one.

Build a feature in this order:

1. **State-service test.** The first layer with logic. Its fake data-service defines
   what the data-service must expose.
2. **State-service**, enough to pass. Not the finished thing.
3. **Component test.**
4. **Component**, enough to pass.
5. **Data-service last** — a thin adapter for the interface the fake already described.

Never build a whole layer before moving on. Data-services get **no unit tests** — they
only map HTTP, and a hand-written mock proves nothing.
