package com.codewithhimanshu.leadscraping.repository;

import com.codewithhimanshu.leadscraping.entity.EmailCampaignRecipient;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface EmailCampaignRecipientRepository extends JpaRepository<EmailCampaignRecipient, Long> {

	List<EmailCampaignRecipient> findByCampaignId(Long campaignId);

	Optional<EmailCampaignRecipient> findByTrackingToken(String trackingToken);
}
