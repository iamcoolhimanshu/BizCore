package com.codewithhimanshu.demo.Repository;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import com.codewithhimanshu.demo.Entity.PosReturn;

@Repository
public interface PosReturnRepository extends JpaRepository<PosReturn, Integer> {

	List<PosReturn> findByAccountId(Long accountId);

	@Query("SELECT r FROM PosReturn r WHERE r.accountId = :accountId AND r.status = :status")
	List<PosReturn> findByAccountIdAndStatus(@Param("accountId") Long accountId, @Param("status") String status);

	@Query("SELECT r FROM PosReturn r WHERE r.accountId = :accountId AND r.original_bill_ref = :billRef")
	List<PosReturn> findByOriginalBillRef(@Param("accountId") Long accountId, @Param("billRef") String billRef);

	@Query("SELECT COALESCE(SUM(r.refund_amount), 0) FROM PosReturn r WHERE r.accountId = :accountId AND r.status = 'Completed'")
	Double sumRefundsByAccountId(@Param("accountId") Long accountId);
}