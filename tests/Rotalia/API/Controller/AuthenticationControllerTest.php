<?php

namespace Tests\Rotalia\API\Controller;

use App\Entity\PointOfSale;
use App\Entity\User;
use Doctrine\DBAL\Exception\DriverException;
use Hautelook\AliceBundle\PhpUnit\RefreshDatabaseTrait;
use PHPUnit\Framework\Attributes\CoversClass;
use Rotalia\API\Controller\AuthenticationController;
use Rotalia\API\Services\Security\AuthenticationFailureHandler;
use Rotalia\API\Services\Security\JsonLogoutResponder;
use Rotalia\API\Services\Security\MemberUserChecker;
use Rotalia\API\Services\Security\UserLastLoginUpdater;
use App\Component\HttpFoundation\JSendResponse;
use Symfony\Component\BrowserKit\Cookie;
use Symfony\Component\HttpFoundation\Response;
use Tests\Helpers\ControllerTestCase;
use Tests\Helpers\EntityManagerAwareTestCase;

#[CoversClass(AuthenticationController::class)]
#[CoversClass(AuthenticationFailureHandler::class)]
#[CoversClass(MemberUserChecker::class)]
#[CoversClass(JsonLogoutResponder::class)]
#[CoversClass(UserLastLoginUpdater::class)]
class AuthenticationControllerTest extends ControllerTestCase
{
    use EntityManagerAwareTestCase;
    use RefreshDatabaseTrait;

    /** MySQL/MariaDB error ER_SP_DOES_NOT_EXIST. */
    private const ERROR_FUNCTION_DOES_NOT_EXIST = 1305;

    public function testCheckUnauthorized(): void
    {
        $client = self::$client;
        $client->request('GET', '/api/authentication');
        self::assertResponseStatusCodeSame(Response::HTTP_OK);
        $this->assertResponseEqualsJsonPath([
            'member' => null,
            'pointOfSaleId' => null,
        ], 'data');
    }

    public function testCheckSuccess(): void
    {
        $user = $this->loginSimpleUser();
        $member = $user->getMember();

        $client = self::$client;
        $client->request('GET', '/api/authentication');
        self::assertResponseStatusCodeSame(Response::HTTP_OK);
        $this->assertResponseEqualsJsonPath([
            'member' => [
                'id' => $user->getLiikmedId(),
                'name' => $member->getFullName(),
                'conventId' => $member->getConventId(),
                'creditBalance' => $member->getTotalCredit(),
                'roles' => $user->getRoles(),
            ],
            'pointOfSaleId' => null,
        ], 'data');
    }

    public function testCheckIncludesPointOfSaleId(): void
    {
        /** @var User $user */
        $user = $this->entityManager->getRepository(User::class)->findOneBy(['username' => 'user1']);

        $pos = (new PointOfSale())
            ->setName('Test kassa')
            ->setHash('test-pos-hash-1234567890abcdef')
            ->setCreatedBy($user->getMember())
            ->setCreatedAt(new \DateTime())
            ->setConvent($user->getMember()->getConvent())
        ;
        $this->entityManager->persist($pos);
        $this->entityManager->flush();

        $client = self::$client;
        $client->getCookieJar()->set(new Cookie('pos_hash', $pos->getHash()));
        $client->request('GET', '/api/authentication');

        self::assertResponseStatusCodeSame(Response::HTTP_OK);
        $this->assertResponseEqualsJsonPath($pos->getId(), 'data.pointOfSaleId');
    }

    public function testJsonSuccess(): void
    {
        $client = self::$client;
        $client->jsonRequest('POST', '/api/authentication', [
            'username' => 'user1',
            'password' => 'test123',
        ]);
        self::assertResponseStatusCodeSame(Response::HTTP_OK);
        self::assertBrowserHasCookie('MOCKSESSID');

        /** @var User $user */
        $user = $this->entityManager->getRepository(User::class)->findOneBy(['username' => 'user1']);
        $this->assertNotEquals('2015-04-09 20:13:15', $user->getLastlogin()->format('Y-m-d H:i:s'));
    }

    public function testJsonWrongPass(): void
    {
        $client = self::$client;
        $client->jsonRequest('POST', '/api/authentication', [
            'username' => 'user1',
            'password' => 'test1234',
        ]);
        self::assertResponseStatusCodeSame(Response::HTTP_UNAUTHORIZED);
        $this->assertResponseEqualsJsonPath([
            'message' => 'Vale kasutaja/parool',
            'status' => JSendResponse::JSEND_STATUS_FAIL,
        ]);
    }

    public function testJsonLoginMigratesOldPasswordHash(): void
    {
        // Legacy account hashed with OLD_PASSWORD(). MariaDB (production, CI) still provides the
        // function; MySQL removed it in 5.7.5, and without it such an account cannot log in at all.
        $connection = $this->entityManager->getConnection();
        try {
            $oldHash = $connection->fetchOne("SELECT OLD_PASSWORD('test123')");
        } catch (DriverException $e) {
            if ($e->getCode() !== self::ERROR_FUNCTION_DOES_NOT_EXIST) {
                throw $e;
            }
            self::markTestSkipped('The database has no OLD_PASSWORD() function; run the tests on MariaDB to cover this.');
        }
        $connection->executeStatement(
            "UPDATE users SET plugin = 'mysql_old_password', password = ? WHERE username = 'user1'",
            [$oldHash]
        );
        // Right after the fixtures load, Doctrine still holds user1 with its old credentials, and the
        // login would use those instead of the row updated above.
        $this->entityManager->clear();
        $usersBefore = (int) $connection->fetchOne('SELECT COUNT(*) FROM users');

        self::$client->jsonRequest('POST', '/api/authentication', [
            'username' => 'user1',
            'password' => 'test123',
        ]);
        self::assertResponseStatusCodeSame(Response::HTTP_OK);

        $row = $connection->fetchAssociative(
            "SELECT plugin, password, PASSWORD('test123') AS native FROM users WHERE username = 'user1'"
        );
        $this->assertSame(User::PLUGIN_NATIVE_PASSWORD, $row['plugin']);
        $this->assertSame($row['native'], $row['password']);
        // The upgrade updates this account only; no other user row is written.
        $this->assertSame($usersBefore, (int) $connection->fetchOne('SELECT COUNT(*) FROM users'));
    }

    public function testJsonLoginRefusedWhenMemberIsMissing(): void
    {
        // An account whose member row is gone - legacy data the old intranet left behind.
        $connection = $this->entityManager->getConnection();
        $connection->executeStatement('SET FOREIGN_KEY_CHECKS = 0');
        $connection->executeStatement(
            "INSERT INTO users (username, password, plugin, liikmed_id, lastlogin, jutukas_lastaccess)
             VALUES ('orphan', 'test123', 'plain', 999999, '2015-01-01 00:00:00', 0)"
        );
        $connection->executeStatement('SET FOREIGN_KEY_CHECKS = 1');

        self::$client->jsonRequest('POST', '/api/authentication', [
            'username' => 'orphan',
            'password' => 'test123',
        ]);

        self::assertResponseStatusCodeSame(Response::HTTP_UNAUTHORIZED);
        $this->assertResponseEqualsJsonPath([
            'message' => AuthenticationFailureHandler::MESSAGE,
            'status' => JSendResponse::JSEND_STATUS_FAIL,
            'data' => ['reason' => MemberUserChecker::REASON_NO_MEMBER],
        ]);

        // Refused, not half logged in: the session check sees nobody.
        self::$client->request('GET', '/api/authentication');
        self::assertResponseStatusCodeSame(Response::HTTP_OK);
        $this->assertResponseEqualsJsonPath(null, 'data.member');
    }

    public function testLogoutSuccess(): void
    {
        $this->loginSimpleUser();

        $client = self::$client;
        $client->jsonRequest('DELETE', '/api/authentication');
        self::assertResponseStatusCodeSame(Response::HTTP_OK);
        $this->assertResponseEqualsJsonPath([
            'status' => JSendResponse::JSEND_STATUS_SUCCESS,
            'data' => 'Väljalogimine õnnestus',
        ]);

        $client->request('GET', '/api/authentication');
        $this->assertResponseEqualsJsonPath(null, 'data.member');
    }

    public function testJsonLoginWithRememberMeSetsCookie(): void
    {
        self::$client->jsonRequest('POST', '/api/authentication', [
            'username' => 'user1',
            'password' => 'test123',
            'rememberMe' => true,
        ]);

        self::assertResponseStatusCodeSame(Response::HTTP_OK);
        self::assertResponseHasCookie('REMEMBERME');
    }

    public function testJsonLoginWithoutRememberMeSetsNoCookie(): void
    {
        self::$client->jsonRequest('POST', '/api/authentication', [
            'username' => 'user1',
            'password' => 'test123',
            'rememberMe' => false,
        ]);

        self::assertResponseStatusCodeSame(Response::HTTP_OK);
        // The response may carry an expired REMEMBERME cookie (Symfony clears any earlier one),
        // but the browser must not end up holding one.
        self::assertBrowserNotHasCookie('REMEMBERME');
    }

    public function testRememberMeKeepsUserLoggedInAfterSessionEnds(): void
    {
        $client = self::$client;
        $client->jsonRequest('POST', '/api/authentication', [
            'username' => 'user1',
            'password' => 'test123',
            'rememberMe' => true,
        ]);

        // The PHP session expires (or the browser is restarted)
        $client->getCookieJar()->expire('MOCKSESSID');

        $client->request('GET', '/api/authentication');
        self::assertResponseStatusCodeSame(Response::HTTP_OK);
        /** @var User $user */
        $user = $this->entityManager->getRepository(User::class)->findOneBy(['username' => 'user1']);
        $this->assertResponseEqualsJsonPath($user->getLiikmedId(), 'data.member.id');
    }

    public function testLogoutClearsRememberMe(): void
    {
        $client = self::$client;
        $client->jsonRequest('POST', '/api/authentication', [
            'username' => 'user1',
            'password' => 'test123',
            'rememberMe' => true,
        ]);

        $client->jsonRequest('DELETE', '/api/authentication');
        self::assertResponseStatusCodeSame(Response::HTTP_OK);
        self::assertBrowserNotHasCookie('REMEMBERME');

        $client->getCookieJar()->expire('MOCKSESSID');
        $client->request('GET', '/api/authentication');
        $this->assertResponseEqualsJsonPath(null, 'data.member');
    }
}
