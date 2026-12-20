# Migration Macros

**Location:** `app/Providers/AppServiceProvider.php`, registered in `registerMigrationMacros()` (called from `boot()`).

Two `Blueprint` macros are registered for use in any module's migrations.

## `defaultFields()`

Adds the standard audit/status columns used by (almost) every module table, **including timestamps and soft-deletes** — do not call `$table->timestamps()` or `$table->softDeletes()` again after this.

```php
Blueprint::macro('defaultFields', function (): void {
    $this->string('status', 30)->nullable()->index();
    $this->boolean('is_archive')->default(false)->index();
    $this->unsignedInteger('created_by')->nullable()->index();
    $this->unsignedInteger('updated_by')->nullable()->index();
    $this->unsignedInteger('deleted_by')->nullable()->index();
    $this->timestamps();
    $this->softDeletes();
});
```

| Column | Type | Default | Nullable | Indexed |
|--------|------|---------|----------|---------|
| `status` | `VARCHAR(30)` | none | Yes | Yes |
| `is_archive` | `TINYINT(1)` (boolean) | `false` | No | Yes |
| `created_by` | `INT UNSIGNED` | none | Yes | Yes |
| `updated_by` | `INT UNSIGNED` | none | Yes | Yes |
| `deleted_by` | `INT UNSIGNED` | none | Yes | Yes |
| `created_at`, `updated_at` | `TIMESTAMP` | via `timestamps()` | Yes | No |
| `deleted_at` | `TIMESTAMP` | via `softDeletes()` | Yes | No |

Notes:
- `status` is a plain string column, not an integer enum — each module casts it to its own PHP backed enum on the model (e.g. `App\Modules\Product\Enums\ProductStatus`), it is **not** a shared/global status vocabulary. There is no default value; it is set explicitly by each module's service layer when a record is created.
- `is_archive` is a boolean flag distinct from `deleted_at` — used for a soft "archive" concept separate from Eloquent's soft-delete (`scopeWithoutArchived()` is the common query scope name across modules). The `bootModel()` helper also sets `is_archive = true` (with `deleted_by`) when a model is deleted.
- `created_by` / `updated_by` / `deleted_by` are filled automatically for models booted with the global `bootModel(static::class)` helper (`app/Helpers/utility.php`) from the authenticated user.
- No foreign key constraints are added for `created_by`/`updated_by`/`deleted_by` (or any module FK column, generally) — the codebase convention is plain `unsignedBigInteger`/`unsignedInteger` columns with an index, no `->constrained()`/`->foreign()`. Referential integrity is enforced in code, not the DB schema.

### Usage

```php
Schema::create('product_categories', function (Blueprint $table) {
    $table->id();
    $table->string('name');
    $table->text('description')->nullable();
    $table->defaultFields();
});
```

## `seoFields()`

Adds a standard set of nullable SEO meta columns. Used by content-facing tables (e.g. CMS, Product).

```php
Blueprint::macro('seoFields', function (): void {
    $this->string('seo_meta_title')->nullable();
    $this->text('seo_meta_keywords')->nullable();
    $this->text('seo_meta_description')->nullable();
    $this->string('seo_canonical_url')->nullable();
    $this->string('seo_og_title')->nullable();
    $this->text('seo_og_description')->nullable();
    $this->string('seo_og_image')->nullable();
});
```

| Column | Type |
|--------|------|
| `seo_meta_title` | `VARCHAR(255)` nullable |
| `seo_meta_keywords` | `TEXT` nullable |
| `seo_meta_description` | `TEXT` nullable |
| `seo_canonical_url` | `VARCHAR(255)` nullable |
| `seo_og_title` | `VARCHAR(255)` nullable |
| `seo_og_description` | `TEXT` nullable |
| `seo_og_image` | `VARCHAR(255)` nullable |
