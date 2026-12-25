package com.codewithhimanshu.Webhook.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.codewithhimanshu.Webhook.entity.Webhook_t;

import java.util.List;

@Repository
public interface Webhook_Repository extends JpaRepository<Webhook_t, Long> {

	List<Webhook_t> findByAccountId(Long accountId);

	List<Webhook_t> findByIsActiveTrueAndEventType(String eventType);

	List<Webhook_t> findByIsActiveTrue();
}
