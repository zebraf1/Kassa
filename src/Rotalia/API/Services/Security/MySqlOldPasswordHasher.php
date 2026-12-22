<?php

namespace Rotalia\API\Services\Security;

use Doctrine\DBAL\Exception;

/**
 * Verifies legacy MySQL OLD_PASSWORD() hashes and migrates them to the native PASSWORD() format.
 *
 * needsRehash() always returns true, so after a successful login Symfony's PasswordMigratingListener
 * hashes the plain password with hash() (native format) and hands it to
 * UserRepository::upgradePassword(), which stores it and switches the user's plugin to
 * mysql_native_password.
 */
class MySqlOldPasswordHasher extends MySqlPasswordHasher
{
    /**
     * @throws Exception
     */
    public function verify(string $hashedPassword, #[\SensitiveParameter] string $plainPassword): bool
    {
        // Note: OLD_PASSWORD does not work since MySQL 5.7.5, but works on MariaDB
        $oldHash = $this->entityManager
            ->getConnection()
            ->executeQuery('SELECT OLD_PASSWORD(:password)', ['password' => $plainPassword])
            ->fetchOne()
        ;

        return hash_equals($hashedPassword, (string) $oldHash);
    }

    public function needsRehash(string $hashedPassword): bool
    {
        return true;
    }
}
