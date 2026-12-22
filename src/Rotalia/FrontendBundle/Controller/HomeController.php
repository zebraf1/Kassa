<?php

namespace Rotalia\FrontendBundle\Controller;

use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\BinaryFileResponse;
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

            switch ($extension) {
                case 'html':
                    $response->headers->set('Content-Type', 'text/html');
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
                    break;
            }

            return $response;

        } else {
            // Do not echo the resolved path: it leaks the filesystem layout.
            throw new NotFoundHttpException();
        }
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
