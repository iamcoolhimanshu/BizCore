package com.codewithhimanshu.dynamicform.repository;

import com.codewithhimanshu.dynamicform.entity.DynamicFormAudit;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface DynamicFormAuditRepository extends JpaRepository<DynamicFormAudit, Long> {

    List<DynamicFormAudit> findByExtensionIdOrderByPerformedAtDesc(Long extensionId);
}
