# Testing

Vitest with **jsdom**, through `@angular/build:unit-test` (`ng test`).
`vitest-base.config.mts` sets no environment and `angular.json` names no browser, so
the builder runs in Node with jsdom. Vitest globals (`describe`, `it`, `vi`) come from
`tsconfig.spec.json`.

The TDD build order is in the Test-driven section of `SKILL.md`. This file covers the how.

### `render()` for components, `TestBed` for services

Not either/or — different layers.

```ts
// Component: render() and screen, from '@testing-library/angular'
await render(UserListComponent, {
  componentProviders: [{ provide: UserStateService, useValue: fake }],
  inputs: { userId: '1' },
});

expect(await screen.findByRole('button', { name: 'Save' })).toBeTruthy();
```

User input goes through `userEvent` from `@testing-library/user-event`, never through a
hand-built DOM event.

```ts
// State-service: TestBed. There is nothing to render.
TestBed.configureTestingModule({
  providers: [UserStateService, { provide: UserDataService, useValue: fakeData }],
});
const state = TestBed.inject(UserStateService);
```

Never call `TestBed.createComponent` or `fixture.detectChanges()`. `render()` runs
change detection, and `findBy*` queries retry, so there is nothing to flush.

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

- `inputs` sets `input()` and `model()` values.
- `on` takes callbacks for `output()` emitters. `componentOutputs` is deprecated.
- `importOverrides` swaps an imported child for a stub, for example
  `{ replace: NavigationComponent, with: MockNavigationComponent }`.
- `routes` wires `RouterTestingModule.withRoutes()`, which has no
  `withComponentInputBinding()`. A spec that needs route params as inputs passes
  `provideRouter(routes, withComponentInputBinding())` in `providers` instead.
- The result gives the queries scoped to the container, `fixture`, `debug()`,
  `rerender()`, and `navigate()`.

### Queries

- **Material components: use the component harness.** `MatSelectHarness` and friends
  hide Material's internal DOM, which changes between versions. A raw
  `getByRole('combobox')` on a `mat-select` breaks on upgrade.
- **Your own components: use Testing Library queries**, by role and accessible name.

Wrap repeated queries in helper functions. **Helpers return elements. Helpers never
assert.** A helper that asserts hides which line failed.

```ts
const saveButton = () => screen.findByRole('button', { name: 'Save' });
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
