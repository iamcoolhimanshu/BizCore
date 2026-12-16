package com.realnet.dynamicform.repository;

import com.realnet.dynamicform.entity.DynamicFormSection;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface DynamicFormSectionRepository extends JpaRepository<DynamicFormSection, Long> {

    List<DynamicFormSection> findByExtensionIdAndActiveTrueOrderBySectionOrderAsc(Long extensionId);

    List<DynamicFormSection> findByExtensionIdOrderBySectionOrderAsc(Long extensionId);

    void deleteByExtensionId(Long extensionId);
}
