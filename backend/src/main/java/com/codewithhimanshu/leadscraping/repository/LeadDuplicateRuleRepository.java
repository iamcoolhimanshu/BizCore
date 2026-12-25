package com.codewithhimanshu.leadscraping.repository;

import com.codewithhimanshu.leadscraping.entity.LeadDuplicateRule;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface LeadDuplicateRuleRepository extends JpaRepository<LeadDuplicateRule, Long> {

	List<LeadDuplicateRule> findByOrgIdIsNullOrderByPriorityAsc();

	List<LeadDuplicateRule> findByOrgIdOrderByPriorityAsc(Long orgId);

	List<LeadDuplicateRule> findByOrgIdAndEnabledOrderByPriorityAsc(Long orgId, Boolean enabled);
}
