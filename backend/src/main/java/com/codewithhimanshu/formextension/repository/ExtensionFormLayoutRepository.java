package com.codewithhimanshu.formextension.repository;

import com.codewithhimanshu.formextension.entity.ExtensionFormLayout;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface ExtensionFormLayoutRepository extends JpaRepository<ExtensionFormLayout, Long> {

    List<ExtensionFormLayout> findByModuleNameAndAccountIdAndActiveOrderBySortOrderAsc(
            String moduleName, Long accountId, boolean active);

    List<ExtensionFormLayout> findByModuleNameAndAccountIdOrderBySortOrderAsc(
            String moduleName, Long accountId);
}
