#!/bin/bash

# PHP CLI binary used on production (Zone) for Composer, the cache warm-up and migrations. Override
# it when switching PHP versions, e.g. `PHP_CLI=php85-cli ./build.sh`; keep it in step with the web
# vhost's PHP version. Where Composer is on the PATH (a local setup) the default is plain `php`.
# Every PHP step uses the same binary: a prod cache compiled by a different PHP version than the web
# vhost runs is what the cutover must avoid.
if COMPOSER_PATH="$(command -v composer)"; then
    PHP_BIN="${PHP_CLI:-php}"
    if head -n 1 "$COMPOSER_PATH" | grep -aq '^#!.*php'; then
        "$PHP_BIN" "$COMPOSER_PATH" install
    else
        # A shell wrapper, which PHP cannot run: it picks the PHP binary for Composer itself.
        if [ -n "$PHP_CLI" ]; then
            echo "Warning: $COMPOSER_PATH is a wrapper, so Composer itself may not run on $PHP_CLI." >&2
        fi
        composer install
    fi
else
    PHP_BIN="${PHP_CLI:-php83-cli}"
    "$PHP_BIN" ../composer.phar install
fi

"$PHP_BIN" -v | head -n 1
"$PHP_BIN" bin/console cache:clear --env=prod

# Bring the production schema up to date. Production carries the legacy schema, so migrations/
# holds incremental changes only - there is no baseline migration that creates the tables.
"$PHP_BIN" bin/console doctrine:migrations:migrate --no-interaction

# shellcheck disable=SC2164
cd src/Rotalia/FrontendBundle/Resources/source/
../../../../../node_modules/bower/bin/bower prune
../../../../../node_modules/bower/bin/bower install
../../../../../node_modules/bower/bin/bower update
../../../../../node_modules/polymer-cli/bin/polymer.js build
