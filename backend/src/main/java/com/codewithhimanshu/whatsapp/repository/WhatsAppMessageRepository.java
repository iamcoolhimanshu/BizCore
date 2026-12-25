package com.codewithhimanshu.whatsapp.repository;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import com.codewithhimanshu.whatsapp.entity.WhatsAppMessage;

@Repository
public interface WhatsAppMessageRepository extends JpaRepository<WhatsAppMessage, Integer> {

    @Query("SELECT w FROM WhatsAppMessage w WHERE w.accountId = :accountId")
    List<WhatsAppMessage> findByAccountId(@Param("accountId") Long accountId);

    @Query("SELECT w FROM WhatsAppMessage w WHERE w.group_id = :groupId")
    List<WhatsAppMessage> findByGroupId(@Param("groupId") String groupId);
}
