package com.codewithhimanshu.demo.Repository;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import com.codewithhimanshu.demo.Entity.OrgSetup;

@Repository
public interface OrgSetupRepository extends JpaRepository<OrgSetup, Integer> {
	List<OrgSetup> findByAccountId(Long accountId);
}