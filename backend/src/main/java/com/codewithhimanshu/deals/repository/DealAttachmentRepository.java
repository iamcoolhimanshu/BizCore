package com.codewithhimanshu.deals.repository;

import com.codewithhimanshu.deals.entity.DealAttachment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface DealAttachmentRepository extends JpaRepository<DealAttachment, Long> {
    List<DealAttachment> findByDealIdOrderByUploadedAtDesc(Integer dealId);
    Optional<DealAttachment> findByFileName(String fileName);
}
