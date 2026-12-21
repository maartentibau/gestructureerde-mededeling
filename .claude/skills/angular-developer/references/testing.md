# Testing

Vitest in **browser mode**, real Chromium via Playwright, `@angular/build:unit-test`.
There is **no jsdom**. Never add a jsdom environment or suggest one — one environment,
one config, identical DOM semantics everywhere.

The TDD build order is in the Test-driven section of `SKILL.md`. This file covers the how.

### `render()` for components, `TestBed` for services

Not either/or — different layers.

```ts
// Component: render(), from 'vitest-browser-angular'
const screen = await render(UserListComponent, {
  componentProviders: [{ provide: UserStateService, useValue: fake }],
  inputs: { userId: '1' },
});

await expect.element(screen.getByRole('button', { name: 'Save' })).toBeVisible();
```

```ts
// State-service: TestBed. There is nothing to render.
TestBed.configureTestingModule({
  providers: [UserStateService, { provide: UserDataService, useValue: fakeData }],
});
const state = TestBed.inject(UserStateService);
```

Never call `TestBed.createComponent` or `fixture.detectChanges()`. Locators
auto-retry, so there is nothing to flush.

### An `rxResource` needs a microtask turn, not only `TestBed.tick()`

Verified against `@angular/core` 22.0.8.

`TestBed.tick()` flushes the effect scheduler. It does **not** flush the microtask
queue. An `rxResource` whose source does not emit synchronously settles through a
Promise, so the `isLoading` → resolved transition happens one microtask later.

Await a real microtask between the emission and the assertion:

```ts
const request = new Subject<Year>();
const state = configureYearState(() => request.asObservable());
TestBed.tick();

expect(state.isLoading()).toBe(true);

request.next(fakeYear());
request.complete();

await Promise.resolve();   // ← without this the assertion below fails
TestBed.tick();

expect(state.isLoading()).toBe(false);
```

The symptom when it is missing:

```
× is loading while the request is open
AssertionError: expected true to be false
```

That failure looks like a broken service. It is a broken test. Do not "fix" the
service, and do not reach for `fakeAsync` or a timeout.

A source that emits synchronously, such as `of(value)`, resolves inside the first
`TestBed.tick()` and needs no await. The trap only appears with a `Subject`, which is
also the only way to observe the loading state at all.

### Mocking

A component injects only its state-service, so a component test mocks exactly one
thing. This is the payoff of the two-layer facade.

State-services expose signals only, so the fake is a plain object. No mocking library
for state — `vi.fn()` only for commands.

```ts
const fake = {
  users: signal([{ id: '1', fullName: 'Ada' }]),
  isLoading: signal(false),
  save: vi.fn(),
};
```

Use **`componentProviders`**, not `providers`. Feature state-services are
route-provided, so they live on the element injector.

### `render()` API notes

- `inputs` accepts `InputSignal` props only. **`model()` signals cannot be passed
  this way.**
- `withRouting` turns on `withComponentInputBinding()` by default, matching the
  router setup. But with `withRouting`, inputs must come from route `data` — the
  `inputs` option is unavailable.
- `outputs` takes callbacks for `output()` emitters.
- The result gives `locator` (scoped to the container), `componentClassInstance`,
  `debug()`, and `routerHarness` when routing is on.

### Queries

- **Material components: use the component harness.** `MatSelectHarness` and friends
  hide Material's internal DOM, which changes between versions. A raw
  `getByRole('combobox')` on a `mat-select` breaks on upgrade.
- **Your own components: use locators**, queried by role and accessible name.

Wrap repeated locators in helper functions. **Helpers return locators. Helpers never
assert.** A helper that asserts hides which line failed.

```ts
const saveButton = (screen: RenderResult<UserListComponent>) =>
  screen.getByRole('button', { name: 'Save' });
```

### What gets tested

| Layer | Tested | Why |
|---|---|---|
| State-service | Yes — the priority | All the real logic, and cheap to test as plain signals |
| Component | DOM tests for real interaction | Not for static markup |
| Data-service | **No** | It only maps HTTP. A hand-written mock proves nothing about the real response |

Data-service mapping is only meaningfully verified against a real backend. Contract
testing (Pact) would do it, but it needs a broker, CI wiring, and provider-side
verification. **Decision: not now.** Do not write unit tests that assert a
data-service maps a mock you wrote yourself.
