package com.codewithhimanshu.users.repository1;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import com.codewithhimanshu.users.entity1.EnterpriseAuditLog;

@Repository
public interface EnterpriseAuditLogRepository
		extends JpaRepository<EnterpriseAuditLog, Long>, JpaSpecificationExecutor<EnterpriseAuditLog> {

	@Query("SELECT DISTINCT e.moduleName FROM EnterpriseAuditLog e WHERE e.moduleName IS NOT NULL ORDER BY e.moduleName ASC")
	List<String> findDistinctModules();

	@Query("SELECT DISTINCT e.actionType FROM EnterpriseAuditLog e WHERE e.actionType IS NOT NULL ORDER BY e.actionType ASC")
	List<String> findDistinctActionTypes();
}
