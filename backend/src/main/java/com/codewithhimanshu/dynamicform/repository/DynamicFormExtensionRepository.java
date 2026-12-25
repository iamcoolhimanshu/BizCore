package com.codewithhimanshu.dynamicform.repository;

import com.codewithhimanshu.dynamicform.entity.DynamicFormExtension;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface DynamicFormExtensionRepository extends JpaRepository<DynamicFormExtension, Long>, JpaSpecificationExecutor<DynamicFormExtension> {

    Optional<DynamicFormExtension> findByExtensionCode(String extensionCode);

    boolean existsByExtensionCode(String extensionCode);

    List<DynamicFormExtension> findByTargetModuleAndTargetEntityAndStatusAndActiveTrueAndDeletedFalse(
            String targetModule, String targetEntity, String status);

    List<DynamicFormExtension> findByTargetModuleAndTargetEntityAndActiveTrueAndDeletedFalse(
            String targetModule, String targetEntity);

    long countByDeletedFalse();

    long countByStatusAndDeletedFalse(String status);

    @Query("SELECT COUNT(DISTINCT d.targetModule) FROM DynamicFormExtension d WHERE d.deleted = false AND d.active = true")
    long countDistinctActiveModules();
}
