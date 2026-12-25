package com.codewithhimanshu.demo.Repository;

import com.codewithhimanshu.demo.Entity.LeadAttachment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface LeadAttachmentRepository extends JpaRepository<LeadAttachment, Long> {
	List<LeadAttachment> findByLeadIdOrderByUploadedAtDesc(Integer leadId);

	Optional<LeadAttachment> findByFileName(String fileName);
}