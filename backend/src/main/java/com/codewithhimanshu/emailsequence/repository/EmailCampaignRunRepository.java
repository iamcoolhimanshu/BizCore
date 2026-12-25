package com.codewithhimanshu.emailsequence.repository;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import com.codewithhimanshu.emailsequence.entity.EmailCampaignRun;

@Repository
public interface EmailCampaignRunRepository extends JpaRepository<EmailCampaignRun, Integer> {

	@Query("SELECT e FROM EmailCampaignRun e WHERE e.accountId = :accountId")
	List<EmailCampaignRun> findByAccountId(@Param("accountId") Long accountId);

	@Query("SELECT e FROM EmailCampaignRun e WHERE e.sequence_id = :sequenceId")
	List<EmailCampaignRun> findBySequenceId(@Param("sequenceId") String sequenceId);
}
