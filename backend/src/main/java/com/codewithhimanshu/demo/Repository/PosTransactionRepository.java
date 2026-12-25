package com.codewithhimanshu.demo.Repository;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import com.codewithhimanshu.demo.Entity.PosTransaction;

@Repository
public interface PosTransactionRepository extends JpaRepository<PosTransaction, Integer> {

	List<PosTransaction> findByAccountId(Long accountId);

	// status is single word — derived query fine
	List<PosTransaction> findByAccountIdAndStatus(Long accountId, String status);

	// store_id is snake_case → must use @Query
	@Query("SELECT p FROM PosTransaction p WHERE p.accountId = :accountId AND p.store_id = :storeId")
	List<PosTransaction> findByAccountIdAndStoreId(@Param("accountId") Long accountId,
			@Param("storeId") String storeId);

	// cashier_id is snake_case → must use @Query
	@Query("SELECT p FROM PosTransaction p WHERE p.accountId = :accountId AND p.cashier_id = :cashierId")
	List<PosTransaction> findByAccountIdAndCashierId(@Param("accountId") Long accountId,
			@Param("cashierId") String cashierId);

	@Query("SELECT p FROM PosTransaction p WHERE p.accountId = :accountId "
			+ "AND (LOWER(p.bill_ref) LIKE LOWER(CONCAT('%',:q,'%')) "
			+ "OR LOWER(p.customer_name) LIKE LOWER(CONCAT('%',:q,'%')) "
			+ "OR LOWER(p.customer_phone) LIKE LOWER(CONCAT('%',:q,'%')) "
			+ "OR LOWER(p.loyalty_id) LIKE LOWER(CONCAT('%',:q,'%')))")
	List<PosTransaction> searchByAccountId(@Param("accountId") Long accountId, @Param("q") String q);

	@Query("SELECT COALESCE(SUM(p.grand_total),0) FROM PosTransaction p "
			+ "WHERE p.accountId = :accountId AND p.status = 'Completed'")
	Double sumRevenueByAccountId(@Param("accountId") Long accountId);
}