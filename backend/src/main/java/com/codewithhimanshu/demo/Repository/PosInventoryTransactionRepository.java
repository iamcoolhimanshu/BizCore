package com.codewithhimanshu.demo.Repository;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import com.codewithhimanshu.demo.Entity.PosInventoryTransaction;

@Repository
public interface PosInventoryTransactionRepository extends JpaRepository<PosInventoryTransaction, Integer> {

	List<PosInventoryTransaction> findByAccountId(Long accountId);

	@Query("SELECT t FROM PosInventoryTransaction t WHERE t.accountId = :accountId AND t.product_id = :productId ORDER BY t.id DESC")
	List<PosInventoryTransaction> findByAccountIdAndProductId(@Param("accountId") Long accountId,
			@Param("productId") Integer productId);

	@Query("SELECT t FROM PosInventoryTransaction t WHERE t.accountId = :accountId AND t.reference_ref = :ref")
	List<PosInventoryTransaction> findByAccountIdAndRef(@Param("accountId") Long accountId, @Param("ref") String ref);

	@Query("SELECT t FROM PosInventoryTransaction t WHERE t.accountId = :accountId ORDER BY t.id DESC")
	List<PosInventoryTransaction> findAllByAccountIdDesc(@Param("accountId") Long accountId);
}