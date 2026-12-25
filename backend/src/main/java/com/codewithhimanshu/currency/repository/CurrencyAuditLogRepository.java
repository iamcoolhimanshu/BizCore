package com.codewithhimanshu.currency.repository;

import com.codewithhimanshu.currency.entity.CurrencyAuditLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CurrencyAuditLogRepository extends JpaRepository<CurrencyAuditLog, Long> {

	List<CurrencyAuditLog> findByEntityTypeAndEntityIdOrderByChangedAtDesc(String entityType, Long entityId);

	List<CurrencyAuditLog> findByAccountIdOrderByChangedAtDesc(Long accountId);
}