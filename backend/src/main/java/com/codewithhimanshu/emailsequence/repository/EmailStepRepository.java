package com.codewithhimanshu.emailsequence.repository;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import com.codewithhimanshu.emailsequence.entity.EmailStep;

@Repository
public interface EmailStepRepository extends JpaRepository<EmailStep, Integer> {

	@Query("SELECT e FROM EmailStep e WHERE e.accountId = :accountId")
	List<EmailStep> findByAccountId(@Param("accountId") Long accountId);

	@Query("SELECT e FROM EmailStep e WHERE e.sequence_id = :sequenceId ORDER BY e.email_order ASC")
	List<EmailStep> findBySequenceIdOrderByEmailOrderAsc(@Param("sequenceId") String sequenceId);
}
