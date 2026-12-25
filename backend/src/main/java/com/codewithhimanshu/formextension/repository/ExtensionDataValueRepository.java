package com.codewithhimanshu.formextension.repository;

import com.codewithhimanshu.formextension.entity.ExtensionDataValue;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Repository
public interface ExtensionDataValueRepository extends JpaRepository<ExtensionDataValue, Long> {

    List<ExtensionDataValue> findByModuleNameAndRecordIdAndAccountId(
            String moduleName, Long recordId, Long accountId);

    Optional<ExtensionDataValue> findByModuleNameAndRecordIdAndFieldKeyAndAccountId(
            String moduleName, Long recordId, String fieldKey, Long accountId);

    @Modifying
    @Transactional
    @Query("DELETE FROM ExtensionDataValue d WHERE d.moduleName = :module AND d.recordId = :recordId AND d.accountId = :accountId")
    void deleteAllForRecord(String module, Long recordId, Long accountId);

    @Query("SELECT d FROM ExtensionDataValue d WHERE d.moduleName = :module AND d.fieldKey = :fieldKey " +
           "AND d.fieldValue = :value AND d.accountId = :accountId")
    List<ExtensionDataValue> findByModuleAndFieldValue(String module, String fieldKey, String value, Long accountId);
}
