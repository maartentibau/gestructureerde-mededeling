# Error handling and interceptors

### Each layer owns one job

| Layer | Job |
|---|---|
| Interceptor | Transform requests and responses. **Never touches UI.** |
| Data-service | Turn `HttpErrorResponse` into a **domain error**. |
| State-service | Expose `error()` from `rxResource`. |
| Component | Render the error inline, and offer retry. |
| `ErrorHandler` | Uncaught exceptions **only**. |

### The double-reporting trap

**An interceptor must never show a snackbar, dialog, or toast.**

If it does, and the component also renders `userResource.error()` inline, the user sees
the same failure twice. This is the most common way HTTP error handling goes wrong.

A global toast is only for errors with **no owner** — uncaught exceptions, via
`ErrorHandler`. Anything reaching a component through `rxResource` has an owner and is
displayed inline.

### HTTP types stop at the data-service

The two-layer facade rules in SKILL.md already say the data-service is the only layer
that knows about HTTP. That includes errors. The state-service and component see `UserNotFound`, never a 404.

```ts
// user-data.service.ts
getUser(id: string): Observable<User> {
  return this.http.get<User>(`/api/users/${id}`).pipe(
    catchError((error: HttpErrorResponse) =>
      throwError(() => (error.status === 404 ? new UserNotFound(id) : new UserRequestFailed(error.status))),
    ),
  );
}
```

A state-service test therefore fakes **domain errors**, never `HttpErrorResponse`.

### Interceptors

Functional only — `HttpInterceptorFn` (`common/types/http.d.ts:2001`), registered with
`withInterceptors()`. Class-based interceptors and `withInterceptorsFromDi()` are
banned.

Legitimate uses: attaching an auth token, correlation IDs, and mapping transport-level
concerns. Not user messaging.

**One sanctioned exception:** a 401 may redirect to `/login` from the auth interceptor.
It is navigation rather than transformation, but the alternative is every state-service
handling 401 identically.

### No blanket retry

**Never add automatic retry to an interceptor.**

Three retries with backoff means six seconds before the user learns anything failed —
the same frozen-UI problem that got resolvers banned in `routing.md`. It also hides real
flakiness.

Instead: surface the error immediately, and offer `resource.reload()` behind a visible
"Try again" control. Retry becomes the user's decision, and it is instant.

Explicit retry on one specific call is fine when that call is known to be flaky.

### Required providers

```ts
provideHttpClient(withInterceptors([authInterceptor])),
provideBrowserGlobalErrorListeners(),
```

`provideBrowserGlobalErrorListeners()` (`core.d.ts:3913`) ships in the default v20+
`ng new` template. It routes uncaught errors and unhandled rejections to `ErrorHandler`.
