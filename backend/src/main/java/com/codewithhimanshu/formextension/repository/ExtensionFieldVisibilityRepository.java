package com.codewithhimanshu.formextension.repository;

import com.codewithhimanshu.formextension.entity.ExtensionFieldVisibility;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface ExtensionFieldVisibilityRepository extends JpaRepository<ExtensionFieldVisibility, Long> {

    List<ExtensionFieldVisibility> findByModuleNameAndAccountIdAndActive(
            String moduleName, Long accountId, boolean active);

    List<ExtensionFieldVisibility> findByModuleNameAndAccountId(String moduleName, Long accountId);
}
