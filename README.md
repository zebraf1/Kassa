Kassa
=====

[![CI](https://github.com/zebraf1/Kassa/actions/workflows/ci.yml/badge.svg)](https://github.com/zebraf1/Kassa/actions/workflows/ci.yml)

Inventory system

Requirements
------------

* PHP 8.3, 8.5 or 8.6 (CI covers all three) with the `ctype`, `iconv`, `json`, `mbstring`, `openssl` and
  `pdo_mysql` extensions
* Composer 2
* MariaDB 11.4 - production runs 11.4, and **MySQL 8 will not work**: login hashes passwords with
  the server-side `PASSWORD()` function, which MySQL 8.0 removed
* Node.js ^20.19 or >=22.12 (Vite's minimum) - only needed to build the frontend, not to run or
  test the API

### Browsers

The frontend (tills and admin pages alike) needs a browser with ES2018, ES modules and native web
components:

| Browser                         | Minimum version |
|---------------------------------|-----------------|
| Chrome, Opera, Samsung Internet | Chrome 64       |
| Edge                            | 79 (Chromium)   |
| Firefox                         | 67              |
| Safari, and any browser on iOS  | Safari 12 / iOS 12 |

Not supported: Internet Explorer, the pre-Chromium Edge (12-18), and devices stuck on iOS 10 or
older (iPhone 5/5c, iPad 2-4, iPad mini 1). There is no legacy (ES5) build, so on those the app
does not load at all.

What that means for devices, e.g. when choosing hardware for a till:

| Device              | Minimum                                                                    |
|---------------------|----------------------------------------------------------------------------|
| iPhone              | iPhone 5s, on iOS 12 or newer                                              |
| iPad                | iPad Air (1st gen), iPad mini 2, iPad (5th gen) or any iPad Pro, on iOS 12 or newer |
| Android phone/tablet | Android 5.0 with an up-to-date Chrome or Firefox. Android 4.1-4.4 works only with the Chrome app, not the built-in browser |
| Windows PC          | Windows 7 or newer, with Chrome, Edge or Firefox. Not Windows XP or Vista: their last browsers are too old |
| Mac                 | macOS 10.12 Sierra or newer (Safari 12), or OS X 10.9-10.11 with Chrome or Firefox |
| Linux               | Any distribution with a current Chrome or Firefox                          |

The browser on the device must be kept up to date; these are the lowest versions that work, not
recommendations.

Setting up from scratch (Windows)
---------------------------------

These steps assume a machine with nothing installed yet. On Linux or macOS they are the same apart
from how PHP, Composer and MariaDB get installed (`apt` / Homebrew).

### 1. Clone the repository

```bash
git clone https://github.com/zebraf1/Kassa.git
cd Kassa
```

### 2. Install PHP

```bash
winget install --id PHP.PHP.8.3
```

The Windows builds ship every extension as a DLL but enable almost none of them. In the PHP install
directory, copy `php.ini-development` to `php.ini` if there is no `php.ini` yet, then uncomment:

```ini
extension=ctype
extension=curl
extension=fileinfo
extension=mbstring
extension=openssl
extension=pdo_mysql
```

Open a new terminal, so the updated `PATH` is picked up, and check the result:

```bash
php -v
php -m
```

### 3. Install Composer

There is no winget package for Composer - use the official Windows installer from
https://getcomposer.org/download/, which detects the PHP you just installed. Then check:

```bash
composer --version
```

### 4. Install MariaDB

Match the major version production runs:

```bash
winget install --id MariaDB.Server --version 11.4.3.0
```

The installer asks for a root password; remember it, step 6 needs it. Then check:

```bash
mariadb --version
```

### 5. Install the PHP dependencies

```bash
composer install
```

### 6. Configure the environment

Copy `.env.local.example` to `.env.local` and fill it in. The application reads three variables:

* `DATABASE_URL` - for example
  `mysql://root:<password>@127.0.0.1:3306/kassa?serverVersion=11.4.3-MariaDB`. The `serverVersion`
  must include `MariaDB` (matching the string the server reports), otherwise Doctrine generates
  SQL for the wrong platform. The older `mariadb-11.4.3` form still works but is deprecated in
  DBAL 3 and removed in DBAL 4.
* `APP_SECRET` - any random string locally.
* `CORS_ALLOW_ORIGIN` - a regex, for example `^https?://(localhost|127\.0\.0\.1)(:[0-9]+)?$`.

`.env.local` is gitignored. Never commit real credentials.

### 7. Create the database

```bash
php bin/console doctrine:database:create
```

Create the schema from the Doctrine entity mappings. `migrations/` holds incremental changes
against the legacy schema only - there is no baseline migration that creates the tables - so a
fresh database is built directly from `src/App/Entity`:

```bash
php bin/console doctrine:schema:create
```

`schema:create` already produces everything the existing migrations do, so mark them as applied
instead of running them (running them against a fresh schema would fail on duplicate columns):

```bash
php bin/console doctrine:migrations:version --add --all --no-interaction
```

### 8. Load sample data

```bash
php bin/console hautelook:fixtures:load
```

This loads `fixtures/`, which includes the users the tests log in as.

### 9. Start the application

```bash
php -S 127.0.0.1:8000 -t public public/index.php
```

The app is now on http://127.0.0.1:8000. PHP's built-in server serves the files under `public/`
directly and routes everything else through `public/index.php`, which is all the API needs.

For a production-like setup, point a web server at `public/index.php` instead. On Apache that means
enabling these modules in `httpd.conf` and rewriting all traffic to the front controller:

```
LoadModule alias_module modules/mod_alias.so
LoadModule rewrite_module modules/mod_rewrite.so
```

Running the tests locally
-------------------------

The suite talks to a real database. In the test environment Doctrine appends a `_test` suffix (see
`when@test` in `config/packages/doctrine.yaml`), so a `DATABASE_URL` pointing at `kassa` gives you
`kassa_test` - your development data is not touched.

Create the test database once:

```bash
php bin/console doctrine:database:create --env=test
php bin/console doctrine:schema:create --env=test
php bin/console doctrine:migrations:version --add --all --no-interaction --env=test
```

Then run the suite:

```bash
vendor/bin/phpunit
```

`php bin/phpunit` is equivalent - it delegates to the same PHPUnit once `composer install` has run.

You do not need to seed the test database: the controller tests use Hautelook's
`RefreshDatabaseTrait`, which reloads `fixtures/` for each test class and rolls back afterwards.

A single file, or a single test by name:

```bash
vendor/bin/phpunit tests/Rotalia/API/Controller/ProductsControllerTest.php
vendor/bin/phpunit --filter testHash
```

After changing an entity, rebuild the test schema:

```bash
php bin/console doctrine:schema:drop --force --env=test
php bin/console doctrine:schema:create --env=test
```

The same steps run on every push and pull request against PHP 8.3, 8.5 and 8.6, next to a job that
builds the frontend - see `.github/workflows/ci.yml`.

Testing against a production dump
---------------------------------

A dump holds real member data. Keep it out of the repository (`*.sql` is gitignored) and delete it
when you are finished.

Import it into a **separate** database, so your fixture data survives:

```bash
mariadb -u root -p -e "CREATE DATABASE kassa_dump CHARACTER SET utf8mb4"
mariadb -u root -p kassa_dump < dump.sql
```

Point the application at it by editing `DATABASE_URL` in `.env.local`:

```
DATABASE_URL="mysql://root:<password>@127.0.0.1:3306/kassa_dump?serverVersion=11.4.3-MariaDB"
```

A dump carries the legacy schema, which is exactly the case the migrations are written for - so
here you run them, rather than creating the schema from the entities:

```bash
php bin/console doctrine:migrations:migrate
```

Check that the entity mappings and the imported schema agree:

```bash
php bin/console doctrine:schema:validate
```

The mapping half must pass. The database half may report leftovers from the pre-Doctrine schema;
read those differences rather than applying them - `doctrine:schema:update` would rewrite tables
the dump depends on.

Then clear the cache and start the server as in step 9:

```bash
php bin/console cache:clear
php -S 127.0.0.1:8000 -t public public/index.php
```

Users from the dump can log in with their real passwords: the hashing is unchanged, and
`PASSWORD()` is evaluated by MariaDB exactly as it is in production.

To run the test suite against dump data instead of fixtures, import into `kassa_dump_test` - the
`_test` suffix Doctrine adds in the test environment - and remove `RefreshDatabaseTrait` from the
test you are debugging, otherwise the fixtures overwrite the imported rows.

Build the frontend
------------------

The frontend lives in `src/Rotalia/FrontendBundle/Resources/source/`: Polymer 3 elements as ES
modules (`elements/`), built by [Vite](https://vite.dev) with the config in `vite.config.mjs` at the
repository root. All its packages come from npm; there is no Bower and no polymer-cli any more.

```bash
npm ci
npm run build
```

The build goes to `src/Rotalia/FrontendBundle/Resources/source/build/default/`, which
`HomeController` serves at `/`. Vite puts a content hash in every file name under `assets/`, so
those are served as cacheable forever, and `index.html` as `no-cache`. Neither the API nor the test
suite needs this step.

While working on the frontend, run Vite's dev server next to the PHP server instead of rebuilding:

```bash
php -S 127.0.0.1:8000 -t public public/index.php
npm run dev
```

The app is then on http://localhost:5173 and reloads as you edit; `/api` requests are proxied to
the PHP server (set `KASSA_API` to proxy elsewhere, e.g. `KASSA_API=http://127.0.0.1:8011`). The
service worker is only registered in a production build.

### Styles

The elements still use Polymer's legacy API and the ShadyCSS apply shim, so `@apply` mixins such
as `--paper-button` keep working: the paper elements read them. The Vaadin grid, date picker and
button are styled through their shadow parts instead (`kassa-grid-styles.js`,
`kassa-date-picker-styles.js`, `kassa-vaadin-button-style.js`), and those modules must be imported
before the component they style. Combo boxes are `vaadin-combo-box-light` around a `paper-input`
(see `kassa-combo-box.js`), which keeps the old Material look.

### Browser target

The build targets ES2018 (`build.target` in `vite.config.mjs`) and has no legacy bundle; see
[Browsers](#browsers) under Requirements for the supported versions. Raise those numbers there if
the target changes.

### Service worker

`service-worker.js` is a Workbox worker; `vite-plugin-pwa` writes the precache list into it at
build time. A new deploy installs a new worker, which takes over at once, and the page reloads
itself and shows "ÕKassa uuendatud".

The Polymer 2 frontend had an sw-precache worker at the same `/service-worker.js` URL, which
browsers replace with the new one on their next update check. Until then the old worker serves its
cached `index.html`, and that page asks the server for its web components polyfills
(`/bower_components/webcomponentsjs/webcomponents-*.js`). The server answers those with a script
that drops the old worker and its caches and reloads (`HomeController::staleFrontendAction`), so the
page comes back as the current frontend. `Clear-Site-Data` is sent too, but Safari 12 ignores it. Cookies are kept, so a point of
sale stays registered.

Browsers often have those polyfills in their HTTP cache and never ask for them, so the old app starts
normally. It then finds the new worker and reloads itself once that is installed. The old worker still
answers that reload, so the new one deletes the `sw-precache-*` caches while installing: the old worker
then has to fetch the page from the server, which is the current frontend.

Deploy a new version
--------------------

### What the server needs

* PHP and MariaDB as listed under [Requirements](#requirements). The command-line PHP needs the
  `dom`, `xml`, `xmlwriter` and `tokenizer` extensions as well, which most PHP builds include:
  `build.sh` also installs the development packages, and PHPUnit requires them.
* Node.js ^20.19 or >=22.12 with npm, for the user that runs `build.sh`. The frontend is built on the
  server; `node_modules/` takes about 120 MB and stays there between deploys.
* Composer 2, either on the `PATH` or as `composer.phar` in the directory above the repository.
* The web server's document root set to `public/`. On Apache, `public/.htaccess` does the
  rewriting, which needs `mod_rewrite` and `AllowOverride` enabled.
* `.env.local` with `APP_ENV=prod` and the production `DATABASE_URL`, `APP_SECRET` and
  `CORS_ALLOW_ORIGIN`. `APP_ENV` matters: the committed `.env` defaults to `dev`, which would run
  the site in debug mode.

### Deploying

Back up the database if the new version contains migrations: `build.sh` applies them without asking.
Then update the code and run the script from the repository root:

```bash
git pull
PHP_CLI=php85-cli sh build.sh
```

`PHP_CLI` is the command-line PHP used for Composer, the cache and the migrations. It must be the same
version as the web server's PHP, because the production cache is compiled with it. Without it the
script uses `php` when Composer is on the `PATH`, and `php83-cli` otherwise.

The script first checks that PHP and Composer can be found. It then builds the frontend (`npm ci` and
`npm run build`), runs `composer install`, prints the PHP version, clears the production cache and
applies pending Doctrine migrations.

The frontend goes first on purpose: clearing the cache puts the new routes live, including the one
that answers stale Polymer 2 pages with a reload, so the new build must already be on disk by then.
It is built in `build/staging` and replaces `build/default` only when complete. If the frontend build
fails, the script stops and the old build stays in place. `staging` and the replaced build are deleted
on every run, so builds do not pile up on the server.

The script stops at the first step that fails, says which one it was and exits with an error, so
migrations never run after a failed `composer install` or cache clear. Stopping does not undo the
steps before it: once the frontend is built, the new version is partly in place and the site may be
broken until you fix the cause and run the script again. If a migration fails, check the database
first.

When it finishes, check that:

* the printed PHP version is the one the web server runs;
* `<php> bin/console doctrine:migrations:status --env=prod` shows no new migrations, where `<php>` is
  the same binary as above;
* the site loads and you can log in. A browser that had the old version open reloads itself.

The first deploy of the Vite frontend leaves the old Bower packages behind. Nothing uses
`src/Rotalia/FrontendBundle/Resources/source/bower_components/` any more, so it can be deleted from
the server to free space.

Other useful commands
---------------------

Add fields to a model:

```bash
php bin/console make:entity
```

Reload the fixtures (add `--env=test` to target the test database):

```bash
php bin/console hautelook:fixtures:load
```
