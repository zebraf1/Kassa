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

    protected function setUp(): void
    {
        $this->buildDir = realpath(
            __DIR__ . '/../../../../src/Rotalia/FrontendBundle/Resources/source/build/default'
        ) ?: '';
        $this->assertNotSame('', $this->buildDir, 'The built frontend directory must exist for this test.');

        // A real, servable file inside the build directory.
        $this->markerName = '__sec_test_' . bin2hex(random_bytes(6));
        file_put_contents($this->buildDir . '/' . $this->markerName . '.html', '<p>ok</p>');
    }

    protected function tearDown(): void
    {
        @unlink($this->buildDir . '/' . $this->markerName . '.html');
        @unlink(dirname($this->buildDir) . '/' . $this->markerName . '.secret');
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
     * Each payload resolves to a real file OUTSIDE the build directory. The controller must refuse
     * them all rather than serve the file.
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
}
