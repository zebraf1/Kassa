# PHP 8.5 migration plan

Branch: `feature/php85-migration`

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

- [ ] Symfony `7.0.*` -> `7.4.*` (LTS), including `extra.symfony.require`; supersedes the
      Dependabot 7.4.24 branches.
- [ ] Doctrine ORM, DBAL (stay on 3.x), migrations, doctrine-bundle -> latest compatible releases.
- [ ] API Platform -> latest 3.x (4.x is a separate, later migration).
- [ ] PHPUnit 10.5 -> 11.5; matching `symfony/phpunit-bridge`; update the XSD reference in
      `phpunit.xml` and `phpunit.xml.dist`.
- [ ] `hautelook/alice-bundle`, `nelmio/alice`, `fakerphp/faker`, `phpdocumentor/*`,
      `phpstan/phpdoc-parser` -> latest compatible releases.
- [ ] Add `config.platform.php: "8.3"` to `composer.json` so the lock file stays installable on
      production's PHP 8.3 even if Composer is run on 8.5 (this is also what keeps rollback cheap).
- [ ] Apply any Symfony 7.1-7.4 upgrade notes / recipe updates.
- [ ] Re-verify the remember-me and logout setup on Symfony 7.4: the `remember_me` and
      `logout.path` firewall settings, and that `DefaultLogoutListener` still runs below priority
      128 so `JsonLogoutResponder`'s JSend response wins over the redirect
      (`AuthenticationControllerTest` covers this).
- [ ] Confirm the member name search tests (Members, Purchases, Reports, Transfers controller
      tests) still pass after the Doctrine upgrades.

**Done when:** all tests green on 8.3 and no new Symfony deprecations in the test run.

## Phase 2 - Run on PHP 8.5

- [ ] Fix the two `JSendResponse` parameters (`?string`).
- [ ] CI matrix: `['8.3', '8.5']`; remove the obsolete branch trigger.
- [ ] One diagnostic run with deprecation reporting widened beyond `src` (vendor included);
      fix or upgrade whatever surfaces.
- [ ] Keep the MariaDB 11.4 CI service unchanged. Password hashing happens in the database, so the
      PHP version does not affect `MySqlPasswordHasherTest`.

**Done when:** CI green on both 8.3 and 8.5.

## Phase 3 - Production cutover

- [ ] Make the PHP binary in `build.sh` configurable (or switch to `php85-cli`).
- [ ] Switch the Zone web vhost to PHP 8.5.
- [ ] Deploy: `cache:clear --env=prod` (required - the container was compiled on 8.3), then
      `doctrine:migrations:migrate`.
- [ ] Smoke test: log in with an existing user (password hash path), product list, credit
      nettings, economy report (majandusaruanne).
- [ ] Smoke test the merged fixes: log in with "Pea mind meeles" on and check the session
      survives after the PHP session expires; log out and check the remember-me cookie is gone
      and the response is JSend; search members by last name.

**Rollback:** switch Zone (web and CLI) back to PHP 8.3 and clear the cache. The lock file still
installs on 8.3 thanks to the `platform` setting from phase 1.

## Phase 4 - Clean-up (after a stable period)

- [ ] Bump `require.php` and `config.platform.php` to 8.5.
- [ ] Drop 8.3 from the CI matrix.
- [ ] Add `symfony/polyfill-php83`, `-php84`, `-php85` to `replace`.
- [ ] README: winget command (`PHP.PHP.8.5`), version notes, CI description.

## Out of scope / later

- Symfony 8 (requires PHP 8.4+).
- API Platform 4.
- PHPUnit 12.
- Any change to `MySqlPasswordHasher` or the MariaDB requirement.
