<?php

namespace Rotalia\API\Services\Security;

use App\Component\HttpFoundation\JSendResponse;
use Symfony\Component\EventDispatcher\Attribute\AsEventListener;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Security\Core\Event\AuthenticationEvent;
use Symfony\Component\Security\Core\Exception\AuthenticationException;
use Symfony\Component\Security\Core\Exception\BadCredentialsException;
use Symfony\Component\Security\Core\Exception\UserNotFoundException;
use Symfony\Component\Security\Http\Authentication\AuthenticationFailureHandlerInterface;

#[AsEventListener(event: AuthenticationEvent::class, method: 'onAuthenticationFailure')]
class AuthenticationFailureHandler implements AuthenticationFailureHandlerInterface
{
    public const MESSAGE = 'Sisse logimine ebaõnnestus';

    public function onAuthenticationFailure(Request $request, AuthenticationException $exception): Response
    {
        if ($exception instanceof UserNotFoundException) {
            return JSendResponse::createFail('Vale kasutaja', Response::HTTP_UNAUTHORIZED);
        }
        if ($exception instanceof BadCredentialsException) {
            return JSendResponse::createFail('Vale kasutaja/parool', Response::HTTP_UNAUTHORIZED);
        }

        // Anything else (e.g. an account without a member) gets a plain message; the reason is
        // for the browser console, never the raw exception text.
        return JSendResponse::createFail(self::MESSAGE, Response::HTTP_UNAUTHORIZED, ['reason' => $exception->getMessageKey()]);
    }
}
