# Coding Standards

## General Rules

- Follow SOLID principles
- Follow PSR-12
- Use dependency injection
- Use typed properties
- Use return types
- Keep controllers thin
- Use service layer
- Use repositories for DB queries

---

## Controller Rules

Controllers must:

- Handle requests/responses only
- Never contain business logic
- Never contain raw queries

---

## Service Rules

Services must:

- Handle business logic
- Handle transactions
- Coordinate repositories
- Dispatch events

---

## Repository Rules

Repositories must:

- Handle database queries only
- Use eager loading
- Avoid business logic

---

## Frontend Rules

- Pages remain thin — delegate logic to composables
- Reusable hooks (`use*` composables) per module in `composables/`
- Reusable components per module in `components/`
- No business logic in UI components
- Use `useForm` from `@inertiajs/react` for form state and submission
- Use `STEP_FIELDS` arrays in composables to route server-side validation errors to the correct wizard step
- Import from a module's `index.ts` re-export (e.g., `@/Modules/Product/admin`), not from deep paths
- Prefer Tailwind CSS v4 utility classes; no custom CSS unless unavoidable
- Use TypeScript strict types throughout; no `any`
- Use HeadlessUI components (`Listbox`, `Combobox`, `Dialog`, etc.) for interactive UI primitives
- Use the shared `NumberInput` (`@/Core/Shared/components/number-input`, usually via a module's `NumberField`) for quantity/amount fields instead of `<input type="number">`
- Gate action buttons with `usePermission().can('permission.name')`, using the shared `auth.permissions` prop
- Use Wayfinder-generated helpers from `@/actions/` or `@/routes/` for URL generation
- The dashboard draws its charts with plain markup. If a Chart.js chart is needed, register it through `@/Core/Shared/utils/chart.ts`
- Build admin add and edit forms from the Form kit (`@/Core/Admin/components/Form`): `FormDialog` on the list page, `FormPage` for the `Create` and `Edit` pages
- Format yen with `yen()` (`@/Modules/Product/admin/components/menu/format`)

## DTO Rules

- DTOs are `readonly` classes with constructor property promotion
- All DTO properties are explicitly typed
- DTOs carry data between controllers, services, and repositories — never passed to views directly

## Model Rules

- Use PHP 8 `#[Fillable([...])]` attribute instead of a `$fillable` property
- Status/type columns are cast to PHP backed enums in the module's `Enums/` directory (e.g. `ProductStatus`, `UserStatus`) — compare against enum cases, never raw strings
- Enums expose `label()` and `options()` (`list<{value, label}>`) for frontend selects
- Use the `defaultFields()` migration macro for `status`, `is_archive`, `created_by`, `updated_by`, `deleted_by`, soft-deletes, timestamps
- All `casts()` must be a method, not a property
- Cascade soft-deletes to child rows in a model observer's `deleting()` hook

## Authorization Rules

- Each module defines a `{Module}Permission` enum with prefixed case names (e.g. `ProductView`, `TableEdit`) and `values()`
- Policies check permissions; a policy that also needs a user-type data scope uses a private `withinScope()` matching on `UserType` (see `UserProfilePolicy`)

## Enum Rules

- Permission enum cases are prefixed with the resource (`ProductCreate`, not `Create`)
- Register every new module permission enum in `App\Modules\Auth\Enums\PermissionEnum::all()`
