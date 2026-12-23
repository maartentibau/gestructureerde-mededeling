# Routing

**No SSR.** This is a client-rendered application. Never add `provideServerRendering`,
never use the `id` option on `rxResource` (that exists only for `TransferState`), and
never write prerender configuration.

### Router setup

```ts
provideRouter(routes, withComponentInputBinding()),
```

`withComponentInputBinding()` is mandatory. Route params, query params and route
`data` then arrive as `input()`, so nothing injects `ActivatedRoute` and nothing
subscribes.

```ts
// route: 'users/:userId'
readonly userId = input.required<string>();   // slot 2 of the member order
```

Never inject `ActivatedRoute` to read a parameter.

### Lazy loading

Lazy by default.

- `loadComponent` for a single route.
- `loadChildren` pointing at `user.routes.ts` once a feature has more than one route.

### Route-level providers

Feature state-services are provided here, not on the root injector. This is what makes
`@Service({ autoProvided: false })` work.

```ts
{
  path: 'users',
  providers: [UserStateService],
  loadChildren: () => import('./user/user.routes').then((m) => m.userRoutes),
}
```

### Guards

Functional only. Class-based guards are deprecated.

```ts
export const authGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);

  return auth.isLoggedIn() || router.createUrlTree(['/login']);
};
```

### Resolvers are banned

Never write a `ResolveFn`. Two reasons:

1. It is a second data path, outside the data-service / state-service layers.
2. It blocks navigation. The old page stays frozen for the whole request, which
   reads to a user as a broken click.

Load through `rxResource` in the state-service and show a skeleton instead.
Navigation is then instant. A skeleton is not flicker — flicker is a layout jump or
a value that changes twice.
