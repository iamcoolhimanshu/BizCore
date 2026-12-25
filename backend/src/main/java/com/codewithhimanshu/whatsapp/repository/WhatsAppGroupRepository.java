package com.codewithhimanshu.whatsapp.repository;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import com.codewithhimanshu.whatsapp.entity.WhatsAppGroup;

@Repository
public interface WhatsAppGroupRepository extends JpaRepository<WhatsAppGroup, Integer> {

	@Query("SELECT w FROM WhatsAppGroup w WHERE w.accountId = :accountId")
	List<WhatsAppGroup> findByAccountId(@Param("accountId") Long accountId);
}
