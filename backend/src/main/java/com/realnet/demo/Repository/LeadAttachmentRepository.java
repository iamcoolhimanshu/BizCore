package com.realnet.demo.Repository;

import com.realnet.demo.Entity.LeadAttachment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface LeadAttachmentRepository extends JpaRepository<LeadAttachment, Long> {
	List<LeadAttachment> findByLeadIdOrderByUploadedAtDesc(Integer leadId);

	Optional<LeadAttachment> findByFileName(String fileName);
}