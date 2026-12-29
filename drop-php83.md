# Dropping PHP 8.3 — raise the project's minimum to PHP 8.5

> CI also covers PHP 8.6. The steps below keep 8.5 as the minimum and 8.6 in the matrix. If
> production goes straight to 8.6, use 8.6 instead of 8.5 throughout and drop 8.5 as well.

Do this as **one commit**, and only **after** production has been cut over to PHP 8.5
and you no longer want 8.3 as a rollback target. Doing only the CI half earlier would
leave `composer.json` and the docs still claiming 8.3 support that nothing verifies.

## 0. Prerequisite — confirm the cutover is done

- Production is deployed and running on PHP 8.5 (the `build.sh` version line printed
  `PHP 8.5.x` on the last deploy).
- You have accepted that rollback to 8.3 is no longer supported. From here on, only 8.5
  and 8.6 are tested, so a later change may quietly stop working on 8.3.

## 1. Remove 8.3 from the CI matrix

In [`.github/workflows/ci.yml`](.github/workflows/ci.yml), drop the `'8.3'` entry so the
matrix lists 8.5 and 8.6:

```yaml
    strategy:
      fail-fast: false
      matrix:
        php:
          - '8.5'
          - '8.6'
```

Everything else in the job (the `PHPUnit (PHP ${{ matrix.php }})` name, the MariaDB
service, the steps) stays as-is and now runs twice.

## 2. Bump the PHP floor in `composer.json`

Two places in [`composer.json`](composer.json):

- **`require.php`** (line ~16): `">=8.3"` → `">=8.5"`
- **`config.platform.php`** (line ~88): `"8.3"` → `"8.5"`

`config.platform.php` is what made the lock file installable on 8.3; raising it is the
switch that ends 8.3 support.

## 3. Re-resolve the lock file

Raising the platform can change which dependency versions Composer picks, so refresh the
lock on PHP 8.5:

```powershell
composer update --no-scripts
```

Review the resulting `composer.lock` diff. If nothing needed to change, Composer only
rewrites the `platform` block — that is fine. Then re-run the security check:

```powershell
composer audit
```

## 4. Update `build.sh`

In [`build.sh`](build.sh) the default binary is still the 8.3 one (line ~21):

```sh
PHP_BIN="${PHP_CLI:-php85-cli}"
```

Change the default from `php83-cli` to `php85-cli`, and reword the comment at the top
(lines ~4–5) so the example no longer frames 8.5 as the override.

## 5. Update the README

In [`README.md`](README.md):

- **Requirements (line ~11):** `PHP 8.3, 8.5 or 8.6 (CI covers all three)` → `PHP 8.5 or 8.6 (CI covers both)`.
- **Install example (line ~65):** `winget install --id PHP.PHP.8.3` → `PHP.PHP.8.5`.
- **Deploy section (line ~360):** the default CLI binary `php83-cli` → `php85-cli`, and drop
  `PHP_CLI=php85-cli` from the example command.
- **CI section (line ~216):** *"against PHP 8.3, 8.5 and 8.6"* → *"against PHP 8.5 and 8.6"*.

## 6. Verify locally

```powershell
php -v
```

Confirm it reports 8.5, then:

```powershell
php bin/console cache:clear --env=test
php bin/phpunit
```

```powershell
composer validate --strict
```

The suite should pass and `composer validate` report no problems.

## 7. Commit and push

```powershell
git add .github/workflows/ci.yml composer.json composer.lock build.sh README.md
git commit -m "Drop PHP 8.3: CI, platform and docs now target 8.5 and 8.6"
git push
```

Then check the PR — CI should now show `PHPUnit (PHP 8.5)`, `PHPUnit (PHP 8.6)` and `Frontend build`, with no 8.3 check.

---

> This file is a working note, like `plan.md`. Delete it (and `plan.md`) before the
> branch is merged.
