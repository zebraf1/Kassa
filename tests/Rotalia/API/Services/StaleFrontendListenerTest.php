<?php

namespace Tests\Rotalia\API\Services;

use App\Component\HttpFoundation\JSendResponse;
use Hautelook\AliceBundle\PhpUnit\RefreshDatabaseTrait;
use PHPUnit\Framework\Attributes\CoversClass;
use PHPUnit\Framework\Attributes\DataProvider;
use Rotalia\API\Services\StaleFrontendListener;
use Symfony\Component\HttpFoundation\Response;
use Tests\Helpers\ControllerTestCase;

#[CoversClass(StaleFrontendListener::class)]
class StaleFrontendListenerTest extends ControllerTestCase
{
    use RefreshDatabaseTrait;

    /**
     * The pre-PHP 8 frontend's writes, as it sent them: trailing slash, form-encoded.
     */
    public static function providerStaleWrites(): array
    {
        return [
            'login' => ['POST', '/api/authentication/', ['username' => 'user1', 'password' => 'test123', 'csrfToken' => 'x']],
            'purchase' => ['POST', '/api/purchase/credit/', ['memberId' => 1]],
            'logout' => ['DELETE', '/api/authentication/', []],
            'product update' => ['PATCH', '/api/products/1/', []],
        ];
    }

    #[DataProvider('providerStaleWrites')]
    public function testStaleWriteIsToldToReloadAndClearsTheOldApp(string $method, string $uri, array $body): void
    {
        self::$client->request($method, $uri, $body);

        self::assertResponseStatusCodeSame(Response::HTTP_GONE);
        self::assertResponseHeaderSame('Clear-Site-Data', StaleFrontendListener::CLEAR_SITE_DATA);
        $this->assertResponseEqualsJsonPath([
            'status' => JSendResponse::JSEND_STATUS_FAIL,
            'message' => StaleFrontendListener::MESSAGE,
        ]);
    }

    public function testStaleReadStillRedirectsButClearsTheOldApp(): void
    {
        self::$client->followRedirects(false);
        self::$client->request('GET', '/api/authentication/');

        self::assertResponseRedirects('http://localhost/api/authentication', Response::HTTP_MOVED_PERMANENTLY);
        self::assertResponseHeaderSame('Clear-Site-Data', StaleFrontendListener::CLEAR_SITE_DATA);
    }

    public function testStaleReadOfProtectedRouteClearsTheOldApp(): void
    {
        self::$client->followRedirects(false);
        self::$client->request('GET', '/api/members/');

        self::assertResponseHeaderSame('Clear-Site-Data', StaleFrontendListener::CLEAR_SITE_DATA);
    }

    public function testCurrentFrontendIsLeftAlone(): void
    {
        self::$client->request('GET', '/api/authentication');
        self::assertResponseIsSuccessful();
        self::assertResponseNotHasHeader('Clear-Site-Data');

        self::$client->jsonRequest('POST', '/api/authentication', ['username' => 'user1', 'password' => 'test123']);
        self::assertResponseIsSuccessful();
        self::assertResponseNotHasHeader('Clear-Site-Data');
    }

    public function testApiRootIsNotTreatedAsStale(): void
    {
        self::$client->followRedirects(false);
        self::$client->request('POST', '/api/');

        self::assertResponseNotHasHeader('Clear-Site-Data');
        $this->assertNotSame(Response::HTTP_GONE, self::$client->getResponse()->getStatusCode());
    }
}
