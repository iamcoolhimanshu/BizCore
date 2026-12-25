package com.codewithhimanshu.formextension.repository;

import com.codewithhimanshu.formextension.entity.ExtensionFieldMaster;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ExtensionFieldMasterRepository extends JpaRepository<ExtensionFieldMaster, Long> {

    List<ExtensionFieldMaster> findByModuleNameAndAccountIdAndActiveOrderBySortOrderAsc(
            String moduleName, Long accountId, boolean active);

    List<ExtensionFieldMaster> findByModuleNameAndAccountIdOrderBySortOrderAsc(
            String moduleName, Long accountId);

    Optional<ExtensionFieldMaster> findByModuleNameAndFieldKeyAndAccountId(
            String moduleName, String fieldKey, Long accountId);

    @Query("SELECT f FROM ExtensionFieldMaster f WHERE f.moduleName = :module AND f.accountId = :accountId " +
           "AND f.sectionName = :section AND f.active = true ORDER BY f.sortOrder ASC")
    List<ExtensionFieldMaster> findBySection(String module, Long accountId, String section);
}
