package com.codewithhimanshu.formextension.repository;

import com.codewithhimanshu.formextension.entity.ExtensionAuditLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface ExtensionAuditLogRepository extends JpaRepository<ExtensionAuditLog, Long> {

    List<ExtensionAuditLog> findByModuleNameAndRecordIdAndAccountIdOrderByCreatedAtDesc(
            String moduleName, Long recordId, Long accountId);

    List<ExtensionAuditLog> findByModuleNameAndRecordIdAndFieldKeyAndAccountIdOrderByCreatedAtDesc(
            String moduleName, Long recordId, String fieldKey, Long accountId);
}
