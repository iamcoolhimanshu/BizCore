package com.codewithhimanshu.demo.Repository;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import com.codewithhimanshu.demo.Entity.ResourceMaster;

@Repository
public interface ResourceMasterRepository extends JpaRepository<ResourceMaster, Integer> {
	List<ResourceMaster> findByAccountId(Long accountId);

	List<ResourceMaster> findByAccountIdAndStatus(Long accountId, String status);

	List<ResourceMaster> findByAccountIdAndOrgId(Long accountId, String orgId);
}