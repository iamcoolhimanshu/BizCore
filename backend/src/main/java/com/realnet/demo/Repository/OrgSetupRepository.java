package com.realnet.demo.Repository;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import com.realnet.demo.Entity.OrgSetup;

@Repository
public interface OrgSetupRepository extends JpaRepository<OrgSetup, Integer> {
	List<OrgSetup> findByAccountId(Long accountId);
}