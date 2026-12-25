package com.codewithhimanshu.calendar.repository;

import com.codewithhimanshu.calendar.entity.SendingRule;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface SendingRuleRepository extends JpaRepository<SendingRule, Integer> {
	List<SendingRule> findByAccountId(Long accountId);

	Optional<SendingRule> findByChannelAndAccountId(String channel, Long accountId);

	List<SendingRule> findByActiveAndAccountId(Boolean active, Long accountId);
}