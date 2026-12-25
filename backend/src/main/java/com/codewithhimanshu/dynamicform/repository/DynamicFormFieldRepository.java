package com.codewithhimanshu.dynamicform.repository;

import com.codewithhimanshu.dynamicform.entity.DynamicFormField;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface DynamicFormFieldRepository extends JpaRepository<DynamicFormField, Long> {

    List<DynamicFormField> findByExtensionIdAndActiveTrueOrderByFieldOrderAsc(Long extensionId);

    List<DynamicFormField> findByExtensionIdOrderByFieldOrderAsc(Long extensionId);

    List<DynamicFormField> findByExtensionIdAndSectionIdAndActiveTrueOrderByFieldOrderAsc(Long extensionId, Long sectionId);

    Optional<DynamicFormField> findByExtensionIdAndFieldKeyAndActiveTrue(Long extensionId, String fieldKey);

    void deleteByExtensionId(Long extensionId);

    long countByExtensionIdAndActiveTrue(Long extensionId);

    long countByActiveTrue();
}
