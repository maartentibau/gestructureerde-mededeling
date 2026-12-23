# Forms

**Signal forms only.** `FormControl`, `FormGroup`, `FormBuilder`, `ReactiveFormsModule`
and template-driven forms (`ngModel`) are all banned. This project binds no form
today, so there are no legacy forms to support.

Signal forms are stable in v22 — 27 `@publicApi 22.0` markers in
`@angular/forms/types/signals.d.ts`. The only experimental export is
`provideExperimentalWebMcpForms`, which is also banned.

### Import surface

`@angular/forms/signals` is a **separate entry point**. Never import these from
`@angular/forms`.

```ts
import { form, schema, submit, required, email, minLength } from '@angular/forms/signals';
```

### Template binding

The directive is **`[formField]`** (`_structure-chunk.d.ts:1187`, exported as
`formField`, required signal input). Older training data says `[control]` — that was
the v21 preview API and it does not exist in v22.

```html
<mat-form-field>
  <input
    matInput
    [formField]="userForm.email"
  />
</mat-form-field>
```

### The schema lives in its own file

This is the main gain over reactive forms — one schema serves the create form and the
edit form.

```ts
// user.schema.ts
import { email, minLength, required, schema } from '@angular/forms/signals';

export const userSchema = schema<UserFormModel>((user) => {
  required(user.name);
  minLength(user.name, 2);
  required(user.email);
  email(user.email);
});
```

### The form model lives in the component

A form is transient UI state. It dies with the view. A half-typed form that outlives
its view is a bug, not a feature. So the form does **not** go in the state-service,
even though other state does.

The state-service supplies the initial value and receives the submit.

```ts
export class UserEditComponent {
  readonly #userState = inject(UserStateService);

  /** Source of truth for the form. `form()` mutates this signal directly. */
  protected readonly model = signal<UserFormModel>({ name: '', email: '' });

  /** Declared straight after the model signal it wraps. */
  protected readonly userForm = form(this.model, userSchema);

  protected async save(): Promise<void> {
    await submit(this.userForm, {
      action: async () => {
        await this.userState.save(this.model());
      },
    });
  }
}
```

Member order: the model `signal()` sits in slot 5, and `form()` goes immediately
after it.

API facts:

- `form(model, schema)` uses the model signal as the source of truth. It does **not**
  copy the data — writing a field writes the model signal.
- `submit(form, { action })` returns `Promise<boolean>`.
- `action` returns `Promise<TreeValidationResult>`, and
  `ValidationSuccess = null | undefined | void`. So an `async` action that returns
  nothing is valid. Return `ValidationError`s from it to surface server-side errors.

### Async validation

**`validateHttp()` is banned.** It fires an HTTP request straight from a validator,
which bypasses the data-service layer.

Use `validateAsync()` and call the data-service through the state-service, so every
request still goes through one layer.

### Available validators

`required`, `email`, `min`, `max`, `minLength`, `maxLength`, `pattern`, `minDate`,
`maxDate`, `validate`, `validateAsync`, `validateTree`, plus `disabled`, `hidden`,
`readonly`, `debounce`. Compose sub-schemas with `apply`, `applyEach`, `applyWhen`,
`applyWhenValue`.
