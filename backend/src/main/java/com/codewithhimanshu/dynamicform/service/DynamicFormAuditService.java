package com.codewithhimanshu.dynamicform.service;

import com.codewithhimanshu.dynamicform.entity.DynamicFormAudit;
import com.codewithhimanshu.dynamicform.repository.DynamicFormAuditRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class DynamicFormAuditService {

    private final DynamicFormAuditRepository auditRepository;

    public void logAudit(Long extensionId, String extensionCode, String action, String details, Long userId, String userName, Long accountId) {
        try {
            DynamicFormAudit audit = DynamicFormAudit.builder()
                    .extensionId(extensionId)
                    .extensionCode(extensionCode)
                    .action(action)
                    .details(details)
                    .performedBy(userId)
                    .performedByName(userName != null ? userName : "System")
                    .accountId(accountId != null ? accountId : 1L)
                    .build();
            auditRepository.save(audit);
        } catch (Exception ex) {
            log.warn("Failed to persist dynamic form audit log: {}", ex.getMessage());
        }
    }

    public List<DynamicFormAudit> getAuditLogs(Long extensionId) {
        return auditRepository.findByExtensionIdOrderByPerformedAtDesc(extensionId);
    }
}
