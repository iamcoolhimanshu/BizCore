package com.codewithhimanshu.whatsapp.repository;

import com.codewithhimanshu.whatsapp.entity.WhatsAppSequenceStep;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface WhatsAppSequenceStepRepository extends JpaRepository<WhatsAppSequenceStep, Integer> {

    @Query("SELECT w FROM WhatsAppSequenceStep w WHERE w.accountId = :accountId")
    List<WhatsAppSequenceStep> findByAccountId(@Param("accountId") Long accountId);

    @Query("SELECT w FROM WhatsAppSequenceStep w WHERE w.sequence_id = :sequenceId ORDER BY w.step_order ASC")
    List<WhatsAppSequenceStep> findBySequenceIdOrderByStepOrderAsc(@Param("sequenceId") String sequenceId);
}
