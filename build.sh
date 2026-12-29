#!/bin/bash

# PHP CLI binary used on production (Zone) for Composer, the cache warm-up and migrations. Override
# it when switching PHP versions, e.g. `PHP_CLI=php85-cli ./build.sh`; keep it in step with the web
# vhost's PHP version. Where Composer is on the PATH (a local setup) the default is plain `php`.
# Every PHP step uses the same binary: a prod cache compiled by a different PHP version than the web
# vhost runs is what the cutover must avoid.
#
# Every step stops the script when it fails, so migrations never run after a failed install or cache
# clear. Stopping does not undo the steps before it: fix the cause and run the script again.

fail() {
    echo "$1" >&2
    exit 1
}

# Check PHP and Composer first, while the running version is still untouched.
if COMPOSER_PATH="$(command -v composer)"; then
    PHP_BIN="${PHP_CLI:-php}"
else
    PHP_BIN="${PHP_CLI:-php83-cli}"
    [ -f ../composer.phar ] || fail "Composer is neither on the PATH nor at ../composer.phar; nothing was deployed."
fi
"$PHP_BIN" -v >/dev/null || fail "Cannot run the PHP binary '$PHP_BIN' (see PHP_CLI); nothing was deployed."

# Frontend: install the locked npm packages and build with Vite into
# src/Rotalia/FrontendBundle/Resources/source/build/default/, which HomeController serves.
# Needs Node.js ^20.19 or >=22.12 (Vite's minimum, see "engines" in package.json). --include=dev
# because the build tools are devDependencies, which npm would skip if NODE_ENV=production.
# Runs first, before composer install clears the cache (its auto-scripts) and so puts the new
# routes live: the new build must already be in place then, or the route that sends stale
# Polymer 2 pages a reload would also catch the old build still on disk and keep reloading them.
# The build goes to build/staging and replaces build/default only once it is complete, so a failed
# build leaves the running app with its cached routes and its old build. Disk space is limited:
# staging and the replaced build are always deleted, so only build/default stays behind.
FRONTEND_BUILD=src/Rotalia/FrontendBundle/Resources/source/build

# Clean up after a run that was interrupted; if it stopped halfway through the swap, undo that first.
if [ ! -d "$FRONTEND_BUILD/default" ] && [ -d "$FRONTEND_BUILD/previous" ]; then
    mv "$FRONTEND_BUILD/previous" "$FRONTEND_BUILD/default"
fi
rm -rf "$FRONTEND_BUILD/staging" "$FRONTEND_BUILD/previous"

node -v
# --outDir is relative to the Vite root, Resources/source. The service worker is written last.
if ! { npm ci --include=dev && npm run build -- --outDir build/staging \
    && [ -f "$FRONTEND_BUILD/staging/index.html" ] && [ -f "$FRONTEND_BUILD/staging/service-worker.js" ]; }; then
    rm -rf "$FRONTEND_BUILD/staging"
    echo "Frontend build failed; nothing was deployed." >&2
    exit 1
fi

if [ -d "$FRONTEND_BUILD/default" ] && ! mv "$FRONTEND_BUILD/default" "$FRONTEND_BUILD/previous"; then
    rm -rf "$FRONTEND_BUILD/staging"
    echo "Could not replace the frontend build; nothing was deployed." >&2
    exit 1
fi
if ! mv "$FRONTEND_BUILD/staging" "$FRONTEND_BUILD/default"; then
    [ -d "$FRONTEND_BUILD/previous" ] && mv "$FRONTEND_BUILD/previous" "$FRONTEND_BUILD/default"
    rm -rf "$FRONTEND_BUILD/staging"
    echo "Could not replace the frontend build; nothing was deployed." >&2
    exit 1
fi
rm -rf "$FRONTEND_BUILD/previous"

if [ -z "$COMPOSER_PATH" ]; then
    "$PHP_BIN" ../composer.phar install
elif head -n 1 "$COMPOSER_PATH" | grep -aq '^#!.*php'; then
    "$PHP_BIN" "$COMPOSER_PATH" install
else
    # A shell wrapper, which PHP cannot run: it picks the PHP binary for Composer itself.
    if [ -n "$PHP_CLI" ]; then
        echo "Warning: $COMPOSER_PATH is a wrapper, so Composer itself may not run on $PHP_CLI." >&2
    fi
    composer install
fi || fail "composer install failed; no migrations were run."

"$PHP_BIN" -v | head -n 1
"$PHP_BIN" bin/console cache:clear --env=prod \
    || fail "Clearing the production cache failed; no migrations were run."

# Bring the production schema up to date. Production carries the legacy schema, so migrations/
# holds incremental changes only - there is no baseline migration that creates the tables.
"$PHP_BIN" bin/console doctrine:migrations:migrate --no-interaction \
    || fail "The database migrations failed; check the database before running the script again."
