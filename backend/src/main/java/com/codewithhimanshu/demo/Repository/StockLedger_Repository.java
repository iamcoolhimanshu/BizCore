package com.codewithhimanshu.demo.Repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.codewithhimanshu.demo.Entity.StockLedger_t;

import java.util.List;

@Repository
public interface StockLedger_Repository extends JpaRepository<StockLedger_t, Long> {
	List<StockLedger_t> findByAccountIdOrderByCreatedAtDesc(Long accountId);

	List<StockLedger_t> findByOrgIdAndAccountIdOrderByCreatedAtDesc(Long orgId, Long accountId);

	List<StockLedger_t> findByItemIdAndAccountIdOrderByCreatedAtDesc(Long itemId, Long accountId);

	List<StockLedger_t> findByTransactionTypeAndAccountId(String transactionType, Long accountId);

	StockLedger_t findFirstByItemIdAndAccountIdOrderByCreatedAtDesc(Long itemId, Long accountId);

	List<StockLedger_t> findByAccountIdAndBalanceQtyGreaterThan(Long accountId, Double threshold);

	List<StockLedger_t> findByAccountIdAndItemIdAndBalanceQtyGreaterThan(Long accountId, Long itemId, Double threshold);

	List<StockLedger_t> findByReferenceId(String referenceId);
}