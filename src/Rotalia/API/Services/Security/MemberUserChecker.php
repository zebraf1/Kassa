<?php

namespace Rotalia\API\Services\Security;

use App\Entity\User;
use Doctrine\ORM\EntityNotFoundException;
use Symfony\Component\Security\Core\Exception\CustomUserMessageAccountStatusException;
use Symfony\Component\Security\Core\User\UserCheckerInterface;
use Symfony\Component\Security\Core\User\UserInterface;

/**
 * Refuses a login whose account points at a member row that no longer exists. Without this the
 * password check passes and the very next request (the session check) fails with a 500.
 */
class MemberUserChecker implements UserCheckerInterface
{
    public const REASON_NO_MEMBER = 'Kasutajakontoga ei ole seotud liiget';

    public function checkPreAuth(UserInterface $user): void
    {
    }

    // After the password check, so only the account's owner learns why.
    public function checkPostAuth(UserInterface $user): void
    {
        if (!$user instanceof User) {
            return;
        }

        try {
            // The member is a lazy proxy: reading a field loads the row.
            $user->getMember()->getFullName();
        } catch (EntityNotFoundException|\TypeError $e) {
            throw new CustomUserMessageAccountStatusException(self::REASON_NO_MEMBER, [], 0, $e);
        }
    }
}
