package com.codewithhimanshu.leadscraping.repository;

import com.codewithhimanshu.leadscraping.entity.RawLeadCapture;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface RawLeadCaptureRepository extends JpaRepository<RawLeadCapture, Long> {

	List<RawLeadCapture> findByOrgIdOrderByCreatedAtDesc(Long orgId);

	List<RawLeadCapture> findByOrgIdAndProcessingStatus(Long orgId, String processingStatus);

	List<RawLeadCapture> findByScraperJobId(Long scraperJobId);

	Optional<RawLeadCapture> findFirstByOrgIdAndDedupeHashAndIdNot(Long orgId, String dedupeHash, Long id);

	List<RawLeadCapture> findByOrgIdAndExtractedEmailIgnoreCase(Long orgId, String email);

	boolean existsByOrgIdAndSubmissionFingerprintAndCreatedAtAfter(Long orgId, String fingerprint,
			java.time.LocalDateTime after);
}
