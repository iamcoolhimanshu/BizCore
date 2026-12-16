package com.realnet.demo.Repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import com.realnet.demo.Entity.LeadNote;

@Repository
public interface LeadNoteRepository extends JpaRepository<LeadNote, Integer> {
	List<LeadNote> findByLeadIdOrderByIdDesc(Integer leadId);
}