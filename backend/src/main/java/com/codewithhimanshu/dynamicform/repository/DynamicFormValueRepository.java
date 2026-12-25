package com.codewithhimanshu.dynamicform.repository;

import com.codewithhimanshu.dynamicform.entity.DynamicFormValue;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface DynamicFormValueRepository extends JpaRepository<DynamicFormValue, Long> {

    List<DynamicFormValue> findByTargetModuleAndTargetEntityAndRecordIdAndActiveTrue(
            String targetModule, String targetEntity, String recordId);

    List<DynamicFormValue> findByExtensionIdAndRecordIdAndActiveTrue(Long extensionId, String recordId);

    Optional<DynamicFormValue> findByTargetModuleAndTargetEntityAndRecordIdAndFieldKeyAndActiveTrue(
            String targetModule, String targetEntity, String recordId, String fieldKey);

    void deleteByTargetModuleAndTargetEntityAndRecordId(String targetModule, String targetEntity, String recordId);
}
