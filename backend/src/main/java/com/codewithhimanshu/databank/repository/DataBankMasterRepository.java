package com.codewithhimanshu.databank.repository;

import com.codewithhimanshu.databank.entity.DataBankMaster;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface DataBankMasterRepository extends JpaRepository<DataBankMaster, Long> {

	List<DataBankMaster> findByOrgIdOrderByCreatedAtDesc(Long orgId);

	List<DataBankMaster> findByOrgIdAndCategoryOrderByCreatedAtDesc(Long orgId, String category);
}
