<?php

namespace Tests\Rotalia\API\Services\Security;

use PHPUnit\Framework\Attributes\CoversClass;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;
use Rotalia\API\Services\Security\AuthenticationFailureHandler;
use App\Component\HttpFoundation\JSendResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Security\Core\Exception\AuthenticationException;
use Symfony\Component\Security\Core\Exception\BadCredentialsException;
use Symfony\Component\Security\Core\Exception\CustomUserMessageAccountStatusException;
use Symfony\Component\Security\Core\Exception\UserNotFoundException;

#[CoversClass(AuthenticationFailureHandler::class)]
class AuthenticationFailureHandlerTest extends TestCase
{
    /**
     * @throws \JsonException
     */
    #[DataProvider(methodName: 'providerOnAuthenticationFailure')]
    public function testOnAuthenticationFailure(AuthenticationException $exception, string $expectMessage, ?array $expectData): void
    {
        $handler = new AuthenticationFailureHandler();
        $response = $handler->onAuthenticationFailure(new Request(), $exception);
        $this->assertEquals(Response::HTTP_UNAUTHORIZED, $response->getStatusCode());
        $json = json_decode($response->getContent(), true, 512, JSON_THROW_ON_ERROR);
        $this->assertEquals(JSendResponse::JSEND_STATUS_FAIL, $json['status']);
        $this->assertEquals($expectMessage, $json['message']);
        $this->assertEquals($expectData, $json['data'] ?? null);
    }

    public static function providerOnAuthenticationFailure(): array
    {
        return [
            'unknown user' => [new UserNotFoundException(), 'Vale kasutaja', null],
            'wrong password' => [new BadCredentialsException(), 'Vale kasutaja/parool', null],
            'account problem' => [
                new CustomUserMessageAccountStatusException('Konto on lukus'),
                AuthenticationFailureHandler::MESSAGE,
                ['reason' => 'Konto on lukus'],
            ],
            // Never the raw exception message, which may be technical.
            'other' => [
                new AuthenticationException('SQLSTATE[HY000] something broke'),
                AuthenticationFailureHandler::MESSAGE,
                ['reason' => 'An authentication exception occurred.'],
            ],
        ];
    }
}
