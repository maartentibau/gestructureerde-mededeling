# House-rules migration

Input for `/story-teller`. Delete this file once the Brief and its issues exist.

Date: 2026-12-21. The rules come from `.claude/skills/angular-developer/`. Each item is code
that breaks a house rule today. The rule stays in the skill as the target for new code.

1. Folders by type: `src/app/components/`, `core/components/`, `core/services/`.
   Target: `features/ogm/pages/...`, `features/ogm/data/`, `app/ui/`.
2. `changeDetection` is set in all components. `app.component.ts` and `main.component.ts`
   set `Eager` without a reason.
3. Lifecycle hooks: `generate.component.ts` (`ngOnInit`) and `controls.component.ts`
   (`ngOnDestroy`). Target: a field initializer and `inject(DestroyRef).onDestroy(...)`.
4. RxJS in components: navigation, main and controls hold `Observable`s with the async
   pipe. Target: `toSignal()` inside `ScreenService`.
5. `@Injectable({ providedIn: 'root' })` in `ogm.service.ts` and `screen.service.ts`, and
   no state-service layer.
6. `private generateOgm` in `input.component.ts`. Target: `#generateOgm`.
7. `NgStyle` in `app.component.html` / `.ts`. Target: `[style.x]` or a class.
8. Styles: raw colors and px (`controls.component.scss` `#0c652b`,
   `create.component.scss`). SCSS breakpoint variables in `screen-media-queries.scss`
   (`$mat-lt-xs` 499px, `$mat-xl` 5000px). A bare `::ng-deep` in `styles.scss`, and
   `::ng-deep` without `:host` in navigation and main. Target: one token pass in
   `styles.scss`.
9. Router: no `withComponentInputBinding()`, no `provideBrowserGlobalErrorListeners()`, no
   focus-to-h1. `withEnabledBlockingInitialNavigation()` and `provideClientHydration()`
   exist without SSR.
10. Specs: `fixture.detectChanges()` in all specs, `TestBed.createComponent` in create,
    generate, validate and navigation, and queries by `data-testid`. Target: `render()`
    and role queries (jsdom, Testing Library).
11. Lint warning: `prefer-ngsrc` in `app.component.html`.
