package com.codewithhimanshu.demo.Repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.Optional;
import java.util.List;
import com.codewithhimanshu.demo.Entity.LeadBant;

@Repository
public interface LeadBantRepository extends JpaRepository<LeadBant, Integer> {
	Optional<LeadBant> findByLeadIdAndBantKey(Integer leadId, String bantKey);

	List<LeadBant> findByLeadId(Integer leadId);
}