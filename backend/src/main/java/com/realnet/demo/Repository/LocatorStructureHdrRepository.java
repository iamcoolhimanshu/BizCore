package com.realnet.demo.Repository;

import com.realnet.demo.Entity.LocatorStructureHdr;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface LocatorStructureHdrRepository extends JpaRepository<LocatorStructureHdr, Integer> {

	List<LocatorStructureHdr> findByAccountId(Long accountId);

	List<LocatorStructureHdr> findByOrgIdAndAccountId(String orgId, Long accountId);

	List<LocatorStructureHdr> findByOrgIdAndStatusAndAccountId(String orgId, String status, Long accountId);

	Optional<LocatorStructureHdr> findByStructureNameAndOrgIdAndAccountId(String structureName, String orgId,
			Long accountId);
}