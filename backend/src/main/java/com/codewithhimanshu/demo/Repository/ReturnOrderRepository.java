package com.codewithhimanshu.demo.Repository;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import com.codewithhimanshu.demo.Entity.ReturnOrder;

@Repository
public interface ReturnOrderRepository extends JpaRepository<ReturnOrder, Integer> {

	List<ReturnOrder> findByAccountId(Long accountId);

	// status is single word — derived query fine
	List<ReturnOrder> findByAccountIdAndStatus(Long accountId, String status);

	// company_id is snake_case → must use @Query
	@Query("SELECT r FROM ReturnOrder r WHERE r.accountId = :accountId AND r.company_id = :companyId")
	List<ReturnOrder> findByAccountIdAndCompanyId(@Param("accountId") Long accountId,
			@Param("companyId") String companyId);

	// Fixed: was using wrong entity name 'B2BReturnOrder' — corrected to
	// 'ReturnOrder'
	@Query("SELECT r FROM ReturnOrder r WHERE r.accountId = :accountId "
			+ "AND (LOWER(r.return_order_ref) LIKE LOWER(CONCAT('%',:q,'%')) "
			+ "OR LOWER(r.company_name) LIKE LOWER(CONCAT('%',:q,'%')) "
			+ "OR LOWER(r.original_so_ref) LIKE LOWER(CONCAT('%',:q,'%')))")
	List<ReturnOrder> searchByAccountId(@Param("accountId") Long accountId, @Param("q") String q);
}