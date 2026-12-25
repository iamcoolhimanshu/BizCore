package com.codewithhimanshu.leadscraping.repository;

import com.codewithhimanshu.leadscraping.entity.ExportHistory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ExportHistoryRepository extends JpaRepository<ExportHistory, Long> {

	List<ExportHistory> findByOrgIdOrderByCreatedAtDesc(Long orgId);
}