package com.codewithhimanshu.demo.Repository;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import com.codewithhimanshu.demo.Entity.HeldSale;

@Repository
public interface HeldSaleRepository extends JpaRepository<HeldSale, Integer> {

	List<HeldSale> findByAccountId(Long accountId);

	@Query("SELECT h FROM HeldSale h WHERE h.accountId = :accountId AND h.status = :status")
	List<HeldSale> findByAccountIdAndStatus(@Param("accountId") Long accountId, @Param("status") String status);

	@Query("SELECT COUNT(h) FROM HeldSale h WHERE h.accountId = :accountId AND h.status = 'Held'")
	Long countHeldByAccountId(@Param("accountId") Long accountId);
}