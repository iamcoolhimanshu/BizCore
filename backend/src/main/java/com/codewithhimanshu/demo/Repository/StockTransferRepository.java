package com.codewithhimanshu.demo.Repository;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import com.codewithhimanshu.demo.Entity.StockTransfer;

@Repository
public interface StockTransferRepository extends JpaRepository<StockTransfer, Integer> {
	List<StockTransfer> findByAccountId(Long accountId);

	List<StockTransfer> findByAccountIdAndStatus(Long accountId, String status);

	List<StockTransfer> findByAccountIdAndSourceOrgId(Long accountId, String sourceOrgId);

	List<StockTransfer> findByAccountIdAndDestOrgId(Long accountId, String destOrgId);
}