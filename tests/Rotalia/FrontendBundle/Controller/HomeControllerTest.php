<?php

namespace Tests\Rotalia\FrontendBundle\Controller;

use PHPUnit\Framework\Attributes\CoversClass;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;
use Rotalia\FrontendBundle\Controller\HomeController;
use Symfony\Component\HttpKernel\Exception\NotFoundHttpException;

#[CoversClass(HomeController::class)]
class HomeControllerTest extends TestCase
{
    private string $buildDir;
    private string $markerName;
    // The topmost directory this test had to create, so tearDown removes exactly what it added.
    private ?string $createdDir = null;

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
            @unlink(dirname($this->buildDir) . '/' . $this->markerName . '.secret');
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
