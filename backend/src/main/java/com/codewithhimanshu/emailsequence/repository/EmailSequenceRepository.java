package com.codewithhimanshu.emailsequence.repository;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import com.codewithhimanshu.emailsequence.entity.EmailSequence;

@Repository
public interface EmailSequenceRepository extends JpaRepository<EmailSequence, Integer> {

	@Query("SELECT e FROM EmailSequence e WHERE e.accountId = :accountId")
	List<EmailSequence> findByAccountId(@Param("accountId") Long accountId);
}
