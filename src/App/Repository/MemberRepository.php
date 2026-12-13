<?php

namespace App\Repository;

use App\Entity\Member;
use Doctrine\Bundle\DoctrineBundle\Repository\ServiceEntityRepository;
use Doctrine\ORM\QueryBuilder;
use Doctrine\Persistence\ManagerRegistry;

/**
 * @extends ServiceEntityRepository<Member>
 */
class MemberRepository extends ServiceEntityRepository
{
    public function __construct(ManagerRegistry $registry)
    {
        parent::__construct($registry, Member::class);
    }

    /**
     * @param int[] $conventIds
     * @return int[]
     */
    public function findIdsByConventIds(array $conventIds): array
    {
        $rows = $this->createQueryBuilder('m')
            ->select('m.id')
            ->andWhere('IDENTITY(m.convent) IN (:conventIds)')
            ->setParameter('conventIds', $conventIds)
            ->getQuery()
            ->getScalarResult()
        ;

        return array_map(static fn (array $row) => (int)$row['id'], $rows);
    }

    /**
     * Keeps only members whose name starts with $name, written either as "first last" or as
     * "last first", so a search by last name finds the member too.
     */
    public static function filterByNameStart(QueryBuilder $query, string $alias, string $parameter, string $name): QueryBuilder
    {
        return $query
            ->andWhere(sprintf(
                "(CONCAT(%1\$s.firstName, ' ', %1\$s.lastName) LIKE :%2\$s OR CONCAT(%1\$s.lastName, ' ', %1\$s.firstName) LIKE :%2\$s)",
                $alias,
                $parameter,
            ))
            ->setParameter($parameter, $name . '%')
        ;
    }
}
