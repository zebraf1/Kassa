# PHP 8.5 / 8.6 migration plan

Branch: `feature/php85-migration`

> **Delete this file (`plan.md`) before merging the branch.** It is a working migration
> plan, not part of the application.

## Summary

The application code is almost ready for PHP 8.5: a scan of `src/` and `tests/` for patterns
deprecated in PHP 8.4 and 8.5 found a single issue. The real risk is the dependency tree, which is
pinned to unsupported versions (Symfony 7.0, an old API Platform 3.2, PHPUnit 10.5). The plan is
therefore to upgrade dependencies first while still on PHP 8.3, then switch PHP, then switch
production - each as a separately verifiable step with an easy rollback.

## Current state

| Area | Now | Notes |
| --- | --- | --- |
| PHP constraint | `>=8.2` | CI runs 8.3 only; production uses `php83-cli` (see `build.sh`) |
| Symfony | `7.0.*` (v7.0.x) | 7.0 has been end-of-life since mid-2024 |
| Doctrine ORM / DBAL | 3.1.2 / 3.8.4 | old point releases |
| API Platform | 3.2.20 | |
| PHPUnit | 10.5.20 | no longer maintained |
| Database | MariaDB 11.4 | must stay MariaDB: `MySqlPasswordHasher` relies on server-side `PASSWORD()` |

### Findings

- **Own code:** implicitly nullable parameters (deprecated in PHP 8.4) in
  `src/App/Component/HttpFoundation/JSendResponse.php`:
  - line 40: `string $jSendMessage = null`
  - line 99: `string $jSendCode = null`

  Both become `?string`. Nothing else was found (no non-canonical casts, backtick shell
  execution, `__sleep`/`__wakeup`, PDO driver-specific constants, `null` array offsets, etc.).
- **Dependencies:** Dependabot already has open branches for `symfony/*` 7.4.24.
- **Tests:** `failOnWarning="true"` means new PHP 8.5 warnings in our code fail CI (good).
  Deprecations are restricted to `src`, so vendor deprecations are not reported by default.
- **Production:** `build.sh` hard-codes `php83-cli`; the web PHP version is configured at Zone.
- **Drift:** README says CI covers PHP 8.2 and 8.3, but the matrix only runs 8.3. CI still
  triggers on the obsolete `feature/php8-migration-completion` branch.

### Merged into this branch

`fix/remember-me-login` (which already includes `fix/member-name-search`) was merged into this
branch, so its pull request also carries these two fixes unless they reach `master` first.

- **Remember-me login** (`config/security.yaml`, `AuthenticationController`,
  `JsonLogoutResponder`): adds a `remember_me` section to the firewall and moves logout
  (`DELETE /api/authentication`) to the firewall's `logout.path`. `JsonLogoutResponder` turns the
  logout response into JSend by listening to `LogoutEvent` at priority 128, which relies on
  Symfony's internal `DefaultLogoutListener` running later at priority 64.
- **Member name search** (`MemberRepository::filterByNameStart`, used by the Members, Purchases,
  Reports and Transfers controllers): matches a name as "first last" or "last first".

Neither adds PHP 8.4/8.5 deprecation patterns (same scan as above).

## Phase 0 - Prerequisites (confirmed)

- [x] Confirm Zone offers PHP 8.5 for both CLI (e.g. `php85-cli`) and the web vhost, with the
      `ctype`, `iconv`, `mbstring`, `openssl` and `pdo_mysql` extensions.
- [x] Agree the target minimum PHP version (proposed: `>=8.5` after production has switched).

## Phase 1 - Dependency upgrade on PHP 8.3

Goal: a modern, supported dependency set that is known to work on PHP 8.5, deployed on 8.3 first.

- [x] Symfony `7.0.*` -> `7.4.*` (LTS), including `extra.symfony.require`; supersedes the
      Dependabot 7.4.24 branches. (Installed: 7.4.26.)
- [x] Doctrine ORM, DBAL (stay on 3.x), migrations, doctrine-bundle -> latest compatible releases.
      (ORM 3.8.0, DBAL 3.10.7, doctrine-bundle 2.19.4, migrations-bundle 3.7.1.)
- [x] ~~API Platform -> latest 3.x~~ **Removed instead.** Every 3.x release (3.4.0-3.4.17) is
      blocked by open security advisories, and the app only used it for an empty `/api/doc` page
      (no API resources). The package, bundle, config and route are gone.
- [x] PHPUnit 10.5 -> 11.5; matching `symfony/phpunit-bridge`; update the XSD reference in
      `phpunit.xml` and `phpunit.xml.dist` (also `restrictDeprecations` ->
      `ignoreIndirectDeprecations`). (Installed: 11.5.58.)
- [x] `hautelook/alice-bundle`, `nelmio/alice`, `fakerphp/faker`, `phpdocumentor/*`,
      `phpstan/phpdoc-parser` -> latest compatible releases (phpdoc-parser now 2.x).
- [x] Add `config.platform.php: "8.3"` to `composer.json` so the lock file stays installable on
      production's PHP 8.3 even if Composer is run on 8.5 (this is also what keeps rollback cheap).
      `require.php` raised from `>=8.2` to `>=8.3`: 8.2 is no longer tested.
- [x] Apply any Symfony 7.1-7.4 upgrade notes / recipe updates: `property_info` recipe
      (`with_constructor_extractor`), generated `config/reference.php` committed. The `form` recipe's
      `csrf.yaml` was not taken - it would enable CSRF config the JSON API never had.
- [x] Symfony 7.4 no longer registers Doctrine entities as services, which exposed a bug in
      `MySqlOldPasswordHasher`: its `#[CurrentUser] User` constructor argument (only valid on
      controller arguments) got a blank autowired `User`, so the old-password migration never
      updated the real account. Now `needsRehash()` + `UserRepository::upgradePassword()`
      (`PasswordUpgraderInterface`) let Symfony migrate the hash after login; covered by
      `AuthenticationControllerTest::testJsonLoginMigratesOldPasswordHash`.
- [x] Re-verify the remember-me and logout setup on Symfony 7.4: the `remember_me` and
      `logout.path` firewall settings, and that `DefaultLogoutListener` still runs below priority
      128 so `JsonLogoutResponder`'s JSend response wins over the redirect
      (`AuthenticationControllerTest` covers this).
- [x] Confirm the member name search tests (Members, Purchases, Reports, Transfers controller
      tests) still pass after the Doctrine upgrades.

**Done when:** all tests green on 8.3 and no new Symfony deprecations in the test run.
Verified locally (Docker, PHP 8.3.37 + MariaDB 11.4): 145 tests green; no deprecations even with
vendor deprecations included.

## Phase 2 - Run on PHP 8.5

- [x] Fix the two `JSendResponse` parameters (`?string`). The diagnostic run found a third:
      `ProductsController::list()` `$conventId` (now `?int`).
- [x] CI matrix: `['8.3', '8.5']`; remove the obsolete branch trigger.
- [x] One diagnostic run with deprecation reporting widened beyond `src` (vendor included);
      fix or upgrade whatever surfaces. Fixed: `QueryBuilder::orderBy()` string directions ->
      `SortDirection` (Doctrine ORM 3.8), `#[\Deprecated]` on the empty
      `User::eraseCredentials()` (Symfony 7.3). Left on 8.5: native lazy objects (phase 4) and
      `ReflectionProperty::setAccessible()` in the test-only `theofidry/alice-data-fixtures`
      (already its latest release).
- [x] Keep the MariaDB 11.4 CI service unchanged. Password hashing happens in the database, so the
      PHP version does not affect `MySqlPasswordHasherTest`.

**Done when:** CI green on both 8.3 and 8.5. Verified locally (PHP 8.5 + MariaDB 11.4: 145 tests
green); GitHub Actions not yet run.

## Phase 2b - Run on PHP 8.6

- [x] Scan `src/`, `tests/` and `vendor/` for constructs changed or deprecated in 8.6: nothing to
      change in our code. In the installed packages the scan found one deprecated call,
      `spl_object_hash()` in `doctrine/collections` `ArrayCollection::__toString()`.
- [x] Session defaults changed in 8.6 (strict mode, HttpOnly, SameSite=Lax): no effect, Symfony
      already sets all three.
- [x] Add `'8.6'` to the CI matrix; README updated.
- [ ] Confirm Zone offers PHP 8.6 for both CLI and the web vhost, with the same extensions as in
      phase 0. If it does not yet, cut over to 8.5 and move to 8.6 later.

**Done when:** CI green on 8.3, 8.5 and 8.6. Verified on GitHub Actions (PHP 8.6.1: 150 tests
green, same deprecations as on 8.5).

## Phase 3 - Production cutover

The steps below say 8.5. If Zone offers 8.6, go straight from 8.3 to 8.6 and use its 8.6 CLI binary
instead.

- [x] Make the PHP binary in `build.sh` configurable: `PHP_CLI=php85-cli ./build.sh` (defaults to
      `php83-cli`).
- [x] `build.sh` runs `cache:clear` and migrations with `$PHP_CLI` too (they used plain `php`, so
      the prod cache could be compiled by a different PHP than the vhost runs), and prints the
      PHP version it uses.
- [ ] Confirm the Zone server has Node.js ^20.19 or >=22.12 with npm (`node -v`, `npm -v`):
      `build.sh` now builds the frontend with Vite and stops if that fails.
- [ ] Check that `.env.local` on the server sets `APP_ENV=prod` (see "Deploy a new version" in the
      README).
- [ ] Back up the production database: `build.sh` applies pending migrations.
- [ ] Switch the Zone web vhost to PHP 8.5.
- [ ] Deploy with `PHP_CLI=php85-cli sh build.sh` and check the version line it prints is 8.5
      (the prod cache must be compiled on 8.5; the old one was compiled on 8.3).
- [ ] Smoke test the new frontend: open the site in a browser that last ran the Polymer 2 version
      and check it reloads into the new one, and that a till stays registered.
- [ ] Smoke test: log in with an existing user (password hash path), product list, credit
      nettings, economy report (majandusaruanne).
- [ ] Smoke test the merged fixes: log in with "Pea mind meeles" on and check the session
      survives after the PHP session expires; log out and check the remember-me cookie is gone
      and the response is JSend; search members by last name.
- [ ] Smoke test the password migration if any account still has `plugin = mysql_old_password`:
      log in with it and check the row switches to `mysql_native_password`.

**Rollback:** switch Zone (web and CLI) back to PHP 8.3 and clear the cache. The lock file still
installs on 8.3 thanks to the `platform` setting from phase 1.

## Phase 4 - Clean-up (after a stable period)

- [ ] Bump `require.php` and `config.platform.php` to 8.5.
- [ ] Drop 8.3 from the CI matrix.
- [ ] Add `symfony/polyfill-php83`, `-php84`, `-php85` to `replace`.
- [ ] Doctrine: replace `enable_lazy_ghost_objects: true` with `enable_native_lazy_objects: true`
      in `config/packages/doctrine.yaml` (needs PHP 8.4+); clears the remaining Doctrine and
      `symfony/var-exporter` lazy-ghost deprecations on 8.5.
- [ ] README: winget command (`PHP.PHP.8.5`), version notes, CI description.

## Out of scope / later

- Symfony 8 (requires PHP 8.4+).
- API Platform (removed in phase 1; reintroduce 4.x only if an API doc or resources are needed).
- PHPUnit 12.
- Any change to `MySqlPasswordHasher` or the MariaDB requirement.
