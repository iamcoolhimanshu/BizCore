package com.codewithhimanshu.demo.Repository;

import com.codewithhimanshu.demo.Entity.LocatorTransactionLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface LocatorTransactionLogRepository extends JpaRepository<LocatorTransactionLog, Long> {

	List<LocatorTransactionLog> findByLocatorIdAndAccountIdOrderByTxnDateDesc(Integer locatorId, Long accountId);

	List<LocatorTransactionLog> findByItemIdAndAccountIdOrderByTxnDateDesc(Long itemId, Long accountId);

	List<LocatorTransactionLog> findBySubinventoryIdAndAccountIdOrderByTxnDateDesc(Integer subinventoryId,
			Long accountId);

	List<LocatorTransactionLog> findByTxnTypeAndAccountIdOrderByTxnDateDesc(String txnType, Long accountId);

	List<LocatorTransactionLog> findByReferenceNoAndAccountId(String referenceNo, Long accountId);

	@Query("SELECT t FROM LocatorTransactionLog t " + "WHERE t.accountId = :accountId " + "AND t.orgId = :orgId "
			+ "AND t.txnDate BETWEEN :from AND :to " + "ORDER BY t.txnDate DESC")
	List<LocatorTransactionLog> findByOrgAndDateRange(@Param("orgId") String orgId, @Param("from") LocalDateTime from,
			@Param("to") LocalDateTime to, @Param("accountId") Long accountId);
}