package com.codewithhimanshu.whatsapp.repository;

import com.codewithhimanshu.whatsapp.entity.WhatsAppSequence;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface WhatsAppSequenceRepository extends JpaRepository<WhatsAppSequence, Integer> {

    @Query("SELECT w FROM WhatsAppSequence w WHERE w.accountId = :accountId")
    List<WhatsAppSequence> findByAccountId(@Param("accountId") Long accountId);
}
