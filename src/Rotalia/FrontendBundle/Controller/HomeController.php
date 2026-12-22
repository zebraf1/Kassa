<?php

namespace Rotalia\FrontendBundle\Controller;

use Rotalia\API\Services\StaleFrontendListener;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\BinaryFileResponse;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\HttpKernel\Exception\NotFoundHttpException;

class HomeController extends AbstractController
{
    /**
     * Frontend bundle all files
     *
     * @param $fname
     * @param $extension
     * @return BinaryFileResponse
     * @throws \Exception
     */
    public function indexAction($fname, $extension): BinaryFileResponse
    {
        // Create a response.
        $path = $this->getPath($fname, $extension);

        if ($path !== null) {
            $response = new BinaryFileResponse($path);

            // Vite puts a content hash in the name of every file under assets/, so those never change.
            if (str_starts_with($fname, 'assets/')) {
                $response->headers->set('Cache-Control', 'public, max-age=31536000, immutable');
            }

            switch ($extension) {
                case 'html':
                    $response->headers->set('Content-Type', 'text/html');
                    // index.html names the current hashed assets: always revalidate it.
                    $response->headers->set('Cache-Control', 'no-cache');
                    break;
                case 'css':
                    $response->headers->set('Content-Type', 'text/css');
                    break;
                case 'js':
                    $response->headers->set('Content-Type', 'application/javascript');
                    // Service has to be reloaded every time
                    if((strpos($fname, 'service') !== false)) {
                        $response->headers->set('Cache-Control', 'no-cache, no-store, must-revalidate');
                    }
                    break;
                case 'png':
                    $response->headers->set('Content-Type', 'image/png');
                    break;
                case 'ico':
                    $response->headers->set('Content-Type', 'image/x-icon');
                    break;
                case 'json':
                    $response->headers->set('Content-Type', 'application/json');
                    $response->headers->set('Cache-Control', 'no-cache');
                    break;
                case 'webmanifest':
                    $response->headers->set('Content-Type', 'application/manifest+json');
                    break;
                case 'svg':
                    $response->headers->set('Content-Type', 'image/svg+xml');
                    break;
                case 'woff2':
                    $response->headers->set('Content-Type', 'font/woff2');
                    break;
                case 'woff':
                    $response->headers->set('Content-Type', 'font/woff');
                    break;
                case 'map':
                    $response->headers->set('Content-Type', 'application/json');
                    break;
            }

            return $response;

        } else {
            // Do not echo the resolved path: it leaks the filesystem layout.
            throw new NotFoundHttpException();
        }
    }

    /**
     * Answers the Polymer 2 frontend's requests for its web components polyfills, which the Vite build
     * no longer has. A browser that last ran that frontend still has its sw-precache worker, which
     * serves the old index.html from its cache; that page then loads the HTML-imports polyfill
     * (bower_components/webcomponentsjs/webcomponents-*.js) from the network, which ends up here.
     *
     * The script drops the old worker and its caches (cookies stay, so a point of sale keeps its
     * pos_hash) and then reloads the page, so the next load is the current frontend straight from the
     * server, which then registers its own worker. Without this the old page would stay blank until
     * the new worker took over and someone reloaded the page by hand. Clear-Site-Data does the same
     * and also empties the HTTP cache, but older Safari versions ignore it, so it is only an extra.
     */
    public function staleFrontendAction(): Response
    {
        $script = <<<'JS'
            // The frontend this page belongs to has been replaced: reload to get the current one.
            (function () {
                function reload() {
                    try { sessionStorage.setItem('cacheUpdate', 'true'); } catch (e) {}
                    location.reload();
                }

                // Without its cache the old worker fetches from the server, so the reload gets the
                // current page even if the browser keeps that worker until the page is gone.
                Promise.all([
                    navigator.serviceWorker.getRegistrations().then(function (registrations) {
                        return Promise.all(registrations.map(function (registration) {
                            return registration.unregister();
                        }));
                    }),
                    caches.keys().then(function (keys) {
                        return Promise.all(keys.filter(function (key) {
                            return key.indexOf('sw-precache-') === 0;
                        }).map(function (key) {
                            return caches.delete(key);
                        }));
                    })
                ]).then(reload, reload);
            })();
            JS;

        return new Response($script . "\n", Response::HTTP_OK, [
            'Content-Type' => 'application/javascript',
            'Cache-Control' => 'no-cache, no-store, must-revalidate',
            'Clear-Site-Data' => StaleFrontendListener::CLEAR_SITE_DATA,
        ]);
    }

    /**
     * Resolves the requested file inside the built frontend directory, or returns null when it does
     * not exist or escapes that directory. The {fname} route parameter allows slashes (and the
     * router decodes %2f), so without this check a request could traverse out of the build directory
     * and read any readable file on the server.
     */
    private function getPath($fname, $extension): ?string
    {
        $baseDir = realpath(__DIR__ . '/../Resources/source/build/default');

        if ($baseDir === false) {
            return null;
        }

        // realpath() collapses ".." and symlinks and returns false for a missing file.
        $path = realpath($baseDir . '/' . $fname . '.' . $extension);

        if ($path === false) {
            return null;
        }

        // Reject anything that resolves outside the build directory.
        if ($path !== $baseDir && !str_starts_with($path, $baseDir . DIRECTORY_SEPARATOR)) {
            return null;
        }

        return $path;
    }
}
