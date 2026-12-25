package com.codewithhimanshu.demo.Repository;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import com.codewithhimanshu.demo.Entity.Meetings;

@Repository
public interface MeetingsRepository extends JpaRepository<Meetings, Integer> {
	List<Meetings> findByLeadId(Integer leadId);

	// ✅ Account-level data isolation
	List<Meetings> findByAccountId(Long accountId);
}