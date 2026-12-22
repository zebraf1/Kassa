#!/bin/bash

# PHP CLI binary used on production (Zone) for Composer, the cache warm-up and migrations. Override
# it when switching PHP versions, e.g. `PHP_CLI=php85-cli ./build.sh`; keep it in step with the web
# vhost's PHP version.
PHP_CLI="${PHP_CLI:-php83-cli}"

# Frontend: install the locked npm packages and build with Vite into
# src/Rotalia/FrontendBundle/Resources/source/build/default/, which HomeController serves.
# Needs Node.js ^20.19 or >=22.12 (Vite's minimum, see "engines" in package.json). --include=dev
# because the build tools are devDependencies, which npm would skip if NODE_ENV=production.
# Runs first, before composer install clears the cache (its auto-scripts) and so puts the new
# routes live: the new build must already be in place then, or the route that sends stale
# Polymer 2 pages a reload would also catch the old build still on disk and keep reloading them.
# If the build fails, stop here: the running app keeps its cached routes and its old build.
node -v
if ! { npm ci --include=dev && npm run build; }; then
    echo "Frontend build failed; nothing else was deployed." >&2
    exit 1
fi

if which composer; then
    PHP_BIN=php
    composer install
else
    # Production setup. Every PHP step uses the same binary: a prod cache compiled by a different
    # PHP version than the web vhost runs is what the cutover must avoid.
    PHP_BIN="$PHP_CLI"
    "$PHP_BIN" ../composer.phar install
fi

"$PHP_BIN" -v | head -n 1
"$PHP_BIN" bin/console cache:clear --env=prod

# Bring the production schema up to date. Production carries the legacy schema, so migrations/
# holds incremental changes only - there is no baseline migration that creates the tables.
"$PHP_BIN" bin/console doctrine:migrations:migrate --no-interaction
