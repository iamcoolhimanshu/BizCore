package com.codewithhimanshu.whatsapp.repository;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import com.codewithhimanshu.whatsapp.entity.WhatsAppInsight;

@Repository
public interface WhatsAppInsightRepository extends JpaRepository<WhatsAppInsight, Integer> {

	@Query("SELECT w FROM WhatsAppInsight w WHERE w.accountId = :accountId")
	List<WhatsAppInsight> findByAccountId(@Param("accountId") Long accountId);

	@Query("SELECT w FROM WhatsAppInsight w WHERE w.group_id = :groupId")
	List<WhatsAppInsight> findByGroupId(@Param("groupId") String groupId);
}
