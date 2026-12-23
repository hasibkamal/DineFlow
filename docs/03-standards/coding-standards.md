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
- Import module files by their full path (e.g., `@/Modules/Product/frontend/types/products/product`); modules have no barrel `index.ts`
- Prefer Tailwind CSS v4 utility classes; no custom CSS unless unavoidable
- Use TypeScript strict types throughout; no `any`
- Use HeadlessUI components (`Listbox`, `Combobox`, `Dialog`, etc.) for interactive UI primitives
- Use the shared `NumberInput` (`@/Core/Shared/components/number-input`, usually via a module's `NumberField`) for quantity/amount fields instead of `<input type="number">`
- Gate action buttons with `usePermission().can('permission.name')`, using the shared `auth.permissions` prop
- Use Wayfinder-generated helpers from `@/actions/` or `@/routes/` for URL generation
- Charts are drawn with plain markup and CSS (the dashboard's `Bars` component); there is no charting library
- For drag-to-sort lists use `useDragSort` (`@/Core/Admin/composables/useDragSort`) with `GripIcon` on the handle, and give the handle arrow keys too
- Times that depend on the clock or time zone ("5 min ago", a live clock) must come from `useNow()` (`@/Modules/Order/admin/components/orders/DeskGrid`), which is `null` during server rendering, to avoid hydration mismatches
- Eager load the relations a page uses: lazy loading throws outside production (`Model::preventLazyLoading()`)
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
