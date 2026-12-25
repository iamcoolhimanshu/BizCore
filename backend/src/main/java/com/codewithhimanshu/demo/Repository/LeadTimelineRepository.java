package com.codewithhimanshu.demo.Repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import com.codewithhimanshu.demo.Entity.LeadTimeline;

@Repository
public interface LeadTimelineRepository extends JpaRepository<LeadTimeline, Integer> {
	List<LeadTimeline> findByLeadIdOrderByIdDesc(Integer leadId);
}