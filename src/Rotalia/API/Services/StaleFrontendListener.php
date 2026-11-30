<?php

namespace Rotalia\API\Services;

use App\Component\HttpFoundation\JSendResponse;
use Symfony\Component\EventDispatcher\Attribute\AsEventListener;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\HttpKernel\Event\RequestEvent;
use Symfony\Component\HttpKernel\Event\ResponseEvent;
use Symfony\Component\HttpKernel\KernelEvents;

/**
 * Cleans up browsers still running the pre-PHP 8 frontend from its service-worker cache. Only that
 * frontend puts a trailing slash on API paths ('/api/' + endpoint + '/'), so such a request
 * identifies it. Every response to it carries Clear-Site-Data, which drops the old service worker
 * and its cache (cookies stay, so a point of sale keeps its pos_hash): the next load is the new app.
 *
 * GETs keep Symfony's trailing-slash redirect, so the old app keeps loading instead of retrying a
 * failed request every half second. Anything else gets a message to reload instead of a 404 - the
 * old app's form-encoded login can't work against the new JSON login anyway.
 */
class StaleFrontendListener
{
    public const CLEAR_SITE_DATA = '"cache", "storage"';
    public const MESSAGE = 'Õllekassa on uuenenud. Värskenda lehte.';

    // Before routing (RouterListener runs at 32) and the firewall (8).
    #[AsEventListener(event: KernelEvents::REQUEST, priority: 64)]
    public function onKernelRequest(RequestEvent $event): void
    {
        $request = $event->getRequest();

        if (!$event->isMainRequest() || !self::isStaleFrontendRequest($request) || $request->isMethodSafe()) {
            return;
        }

        $event->setResponse(JSendResponse::createFail(self::MESSAGE, Response::HTTP_GONE));
    }

    #[AsEventListener(event: KernelEvents::RESPONSE)]
    public function onKernelResponse(ResponseEvent $event): void
    {
        if ($event->isMainRequest() && self::isStaleFrontendRequest($event->getRequest())) {
            $event->getResponse()->headers->set('Clear-Site-Data', self::CLEAR_SITE_DATA);
        }
    }

    private static function isStaleFrontendRequest(Request $request): bool
    {
        $path = $request->getPathInfo();

        return str_starts_with($path, '/api/') && strlen($path) > strlen('/api/') && str_ends_with($path, '/');
    }
}
