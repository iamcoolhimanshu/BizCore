package com.codewithhimanshu.leadscore.repository;

import com.codewithhimanshu.leadscore.entity.LeadScore;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface LeadScoreRepository extends JpaRepository<LeadScore, Integer> {
	Optional<LeadScore> findByContactId(Integer contactId);

	Optional<LeadScore> findByLeadId(Integer leadId);

	List<LeadScore> findByAccountId(Long accountId);

	List<LeadScore> findByStatus(String status);
}