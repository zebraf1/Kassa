<?php

namespace Rotalia\API\Services\Security;

use App\Component\HttpFoundation\JSendResponse;
use Symfony\Component\EventDispatcher\Attribute\AsEventListener;
use Symfony\Component\Security\Http\Event\LogoutEvent;

/**
 * The firewall handles logout (DELETE /api/authentication) so that the remember-me cookie is
 * cleared too. Its default response is a redirect; the frontend expects JSend instead.
 * Runs before Symfony's DefaultLogoutListener (priority 64), which only redirects when no
 * response has been set yet.
 */
#[AsEventListener(event: LogoutEvent::class, method: 'onLogout', priority: 128)]
class JsonLogoutResponder
{
    public const MESSAGE = 'Väljalogimine õnnestus';

    public function onLogout(LogoutEvent $event): void
    {
        $event->setResponse(JSendResponse::createSuccess(self::MESSAGE));
    }
}
