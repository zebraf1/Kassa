<?php

namespace Tests\Rotalia\API\Services\Security;

use Doctrine\DBAL\Connection;
use Doctrine\DBAL\Exception;
use Doctrine\DBAL\Result;
use Doctrine\ORM\EntityManager;
use PHPUnit\Framework\Attributes\CoversClass;
use PHPUnit\Framework\Attributes\UsesClass;
use PHPUnit\Framework\TestCase;
use Rotalia\API\Services\Security\MySqlOldPasswordHasher;
use Rotalia\API\Services\Security\MySqlPasswordHasher;

#[CoversClass(MySqlOldPasswordHasher::class)]
#[UsesClass(MySqlPasswordHasher::class)]
class MySqlOldPasswordHasherTest extends TestCase
{
    private MySqlOldPasswordHasher $hasher;

    /**
     * The database functions are mocked so the queries the hasher sends can be asserted:
     * OLD_PASSWORD() for verifying, PASSWORD() (native format) for new hashes.
     * AuthenticationControllerTest covers the real MariaDB functions and the login migration.
     */
    protected function setUp(): void
    {
        $connection = $this->getMockBuilder(Connection::class)
            ->disableOriginalConstructor()
            ->onlyMethods(['executeQuery'])
            ->getMock();
        $connection->method('executeQuery')->willReturnCallback(function (string $sql) {
            $result = $this->getMockBuilder(Result::class)
                ->disableOriginalConstructor()
                ->onlyMethods(['fetchOne'])
                ->getMock();
            $result->method('fetchOne')->willReturn(match ($sql) {
                'SELECT OLD_PASSWORD(:password)' => 'oldhash',
                'SELECT PASSWORD(:password)' => '*NATIVEHASH',
            });

            return $result;
        });
        $entityManager = $this->getMockBuilder(EntityManager::class)
            ->disableOriginalConstructor()
            ->onlyMethods(['getConnection'])
            ->getMock();
        $entityManager->method('getConnection')->willReturn($connection);

        $this->hasher = new MySqlOldPasswordHasher($entityManager);
    }

    /**
     * @throws Exception
     */
    public function testHashUsesNativeFormat(): void
    {
        $this->assertSame('*NATIVEHASH', $this->hasher->hash('plainPassword'));
    }

    /**
     * @throws Exception
     */
    public function testVerifyAgainstOldPassword(): void
    {
        $this->assertTrue($this->hasher->verify('oldhash', 'plainPassword'));
        $this->assertFalse($this->hasher->verify('otherhash', 'plainPassword'));
    }

    public function testAlwaysNeedsRehash(): void
    {
        $this->assertTrue($this->hasher->needsRehash('oldhash'));
    }
}
