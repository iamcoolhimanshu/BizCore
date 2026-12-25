package com.codewithhimanshu.formextension.repository;

import com.codewithhimanshu.formextension.entity.ExtensionDropdownMaster;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface ExtensionDropdownMasterRepository extends JpaRepository<ExtensionDropdownMaster, Long> {

    List<ExtensionDropdownMaster> findByMasterCodeAndAccountIdAndActiveOrderBySortOrderAsc(
            String masterCode, Long accountId, boolean active);

    List<ExtensionDropdownMaster> findByMasterCodeAndActiveOrderBySortOrderAsc(
            String masterCode, boolean active);

    void deleteByMasterCodeAndAccountId(String masterCode, Long accountId);
}
