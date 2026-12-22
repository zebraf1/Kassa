<?php

namespace Tests\Rotalia\FrontendBundle\Controller;

use PHPUnit\Framework\Attributes\CoversClass;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;
use Rotalia\API\Services\StaleFrontendListener;
use Rotalia\FrontendBundle\Controller\HomeController;
use Symfony\Component\Config\FileLocator;
use Symfony\Component\HttpKernel\Exception\NotFoundHttpException;
use Symfony\Component\Routing\Loader\YamlFileLoader;
use Symfony\Component\Routing\Matcher\UrlMatcher;
use Symfony\Component\Routing\RequestContext;

#[CoversClass(HomeController::class)]
class HomeControllerTest extends TestCase
{
    private string $buildDir;
    private string $markerName;
    // The topmost directory this test had to create, so tearDown removes exactly what it added.
    private ?string $createdDir = null;
    private bool $createdAssetsDir = false;

    protected function setUp(): void
    {
        $sourceDir = __DIR__ . '/../../../../src/Rotalia/FrontendBundle/Resources/source';
        $buildDefault = $sourceDir . '/build/default';

        // build/default is produced by the frontend build and is absent in CI (and in a fresh
        // checkout), so create it when missing and remember what to clean up afterwards.
        if (!is_dir($buildDefault)) {
            $this->createdDir = is_dir($sourceDir . '/build') ? $buildDefault : $sourceDir . '/build';
            mkdir($buildDefault, 0777, true);
        }

        $this->buildDir = realpath($buildDefault);

        // A real, servable file inside the build directory.
        $this->markerName = '__sec_test_' . bin2hex(random_bytes(6));
        file_put_contents($this->buildDir . '/' . $this->markerName . '.html', '<p>ok</p>');
    }

    protected function tearDown(): void
    {
        if (isset($this->buildDir)) {
            @unlink($this->buildDir . '/' . $this->markerName . '.html');
            @unlink($this->buildDir . '/' . $this->markerName . '.svg');
            @unlink($this->buildDir . '/assets/' . $this->markerName . '.js');
            @unlink(dirname($this->buildDir) . '/' . $this->markerName . '.secret');
            if ($this->createdAssetsDir) {
                @rmdir($this->buildDir . '/assets');
            }
        }

        if ($this->createdDir !== null) {
            $this->removeRecursively($this->createdDir);
        }
    }

    public function testServesFileInsideBuildDirectory(): void
    {
        $response = (new HomeController())->indexAction($this->markerName, 'html');

        $this->assertSame(
            $this->buildDir . DIRECTORY_SEPARATOR . $this->markerName . '.html',
            $response->getFile()->getPathname()
        );
        $this->assertSame('text/html', $response->headers->get('Content-Type'));
        // index.html names the current hashed assets, so the browser must revalidate it every time.
        $this->assertStringContainsString('no-cache', $response->headers->get('Cache-Control'));
    }

    public function testHashedAssetsAreCachedForever(): void
    {
        if (!is_dir($this->buildDir . '/assets')) {
            mkdir($this->buildDir . '/assets');
            $this->createdAssetsDir = true;
        }
        file_put_contents($this->buildDir . '/assets/' . $this->markerName . '.js', '// ok');

        $response = (new HomeController())->indexAction('assets/' . $this->markerName, 'js');

        $this->assertSame('application/javascript', $response->headers->get('Content-Type'));
        $this->assertSame('immutable, max-age=31536000, public', $response->headers->get('Cache-Control'));
    }

    public function testServesSvgAsImage(): void
    {
        file_put_contents($this->buildDir . '/' . $this->markerName . '.svg', '<svg xmlns="http://www.w3.org/2000/svg"/>');

        $response = (new HomeController())->indexAction($this->markerName, 'svg');

        $this->assertSame('image/svg+xml', $response->headers->get('Content-Type'));
    }

    public function testStaleFrontendPolyfillClearsSiteDataAndReloads(): void
    {
        $response = (new HomeController())->staleFrontendAction();

        $this->assertSame(200, $response->getStatusCode());
        $this->assertSame('application/javascript', $response->headers->get('Content-Type'));
        $this->assertSame(StaleFrontendListener::CLEAR_SITE_DATA, $response->headers->get('Clear-Site-Data'));
        $this->assertStringContainsString('no-store', $response->headers->get('Cache-Control'));
        // Safari 12 ignores Clear-Site-Data, so the script has to clean up before it reloads.
        $this->assertStringContainsString('registration.unregister()', $response->getContent());
        $this->assertStringContainsString("key.indexOf('sw-precache-')", $response->getContent());
        $this->assertStringContainsString('.then(reload, reload)', $response->getContent());
    }

    /**
     * The polyfill route must win over the catch-all file route, and match only the polyfills.
     */
    #[DataProvider('routedPaths')]
    public function testRoutesOldPolyfillsToStaleFrontendAction(string $path, string $expectedRoute): void
    {
        $configDir = __DIR__ . '/../../../../src/Rotalia/FrontendBundle/Resources/config';
        $routes = (new YamlFileLoader(new FileLocator($configDir)))->load('routing.yaml');

        $match = (new UrlMatcher($routes, new RequestContext()))->match($path);

        $this->assertSame($expectedRoute, $match['_route']);
    }

    public static function routedPaths(): array
    {
        return [
            'HTML imports polyfill' => ['/bower_components/webcomponentsjs/webcomponents-hi.js', 'rotalia_frontend_stale_polyfill'],
            'loader polyfill'       => ['/bower_components/webcomponentsjs/webcomponents-loader.js', 'rotalia_frontend_stale_polyfill'],
            'other bower file'      => ['/bower_components/webcomponentsjs/custom-elements-es5-adapter.js', 'rotalia_frontend_common'],
            'index'                 => ['/index.html', 'rotalia_frontend_common'],
            'hashed asset'          => ['/assets/index-AbC123.js', 'rotalia_frontend_common'],
        ];
    }

    /**
     * Each payload resolves to a path OUTSIDE the build directory (or to nothing). The controller
     * must refuse them all rather than serve a file.
     */
    #[DataProvider('traversalPayloads')]
    public function testRefusesPathTraversal(string $fname, string $extension): void
    {
        $this->expectException(NotFoundHttpException::class);
        (new HomeController())->indexAction($fname, $extension);
    }

    public static function traversalPayloads(): array
    {
        // build/default is seven segments below the repository root
        // (src/Rotalia/FrontendBundle/Resources/source/build/default), so composer.json at the root
        // is seven parent steps up.
        return [
            'repo composer.json' => [str_repeat('../', 7) . 'composer', 'json'],
            'parent directory'   => ['../' . 'index', 'html'],
            'absent file'        => ['this-file-does-not-exist', 'html'],
        ];
    }

    public function testRefusesFileJustOutsideBuildDirectory(): void
    {
        // Plant a file one level up from the build directory and try to reach it with "..".
        $secret = dirname($this->buildDir) . '/' . $this->markerName . '.secret';
        file_put_contents($secret, 'top secret');

        $this->expectException(NotFoundHttpException::class);
        (new HomeController())->indexAction('../' . $this->markerName, 'secret');
    }

    private function removeRecursively(string $path): void
    {
        if (is_dir($path)) {
            foreach (scandir($path) ?: [] as $entry) {
                if ($entry !== '.' && $entry !== '..') {
                    $this->removeRecursively($path . '/' . $entry);
                }
            }
            @rmdir($path);
        } else {
            @unlink($path);
        }
    }
}
