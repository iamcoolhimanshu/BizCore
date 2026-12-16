package com.realnet.leadscraping.repository;

import com.realnet.leadscraping.entity.LeadAddress;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface LeadAddressRepository extends JpaRepository<LeadAddress, Long> {

	List<LeadAddress> findByLeadId(Integer leadId);

	List<LeadAddress> findByOrgId(Long orgId);
}
