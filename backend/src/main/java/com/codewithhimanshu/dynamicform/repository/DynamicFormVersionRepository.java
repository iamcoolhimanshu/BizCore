package com.codewithhimanshu.dynamicform.repository;

import com.codewithhimanshu.dynamicform.entity.DynamicFormVersion;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface DynamicFormVersionRepository extends JpaRepository<DynamicFormVersion, Long> {

    List<DynamicFormVersion> findByExtensionIdOrderByVersionNumberDesc(Long extensionId);

    Optional<DynamicFormVersion> findByExtensionIdAndVersionNumber(Long extensionId, Integer versionNumber);

    Optional<DynamicFormVersion> findTopByExtensionIdOrderByVersionNumberDesc(Long extensionId);
}
