package com.codewithhimanshu.whatsapp.repository;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import com.codewithhimanshu.whatsapp.entity.WhatsAppTask;

@Repository
public interface WhatsAppTaskRepository extends JpaRepository<WhatsAppTask, Integer> {

	@Query("SELECT w FROM WhatsAppTask w WHERE w.accountId = :accountId")
	List<WhatsAppTask> findByAccountId(@Param("accountId") Long accountId);

	@Query("SELECT w FROM WhatsAppTask w WHERE w.assigned_to = :assignedTo")
	List<WhatsAppTask> findByAssignedTo(@Param("assignedTo") String assignedTo);
}
