package com.codewithhimanshu.i18n.repository;

import com.codewithhimanshu.i18n.entity.ExchangeRateSchedulerConfig;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ExchangeRateSchedulerConfigRepository extends JpaRepository<ExchangeRateSchedulerConfig, Long> {

	List<ExchangeRateSchedulerConfig> findByAccountIdOrderByPriorityAsc(Long accountId);

	List<ExchangeRateSchedulerConfig> findByAccountIdAndIsActiveTrueOrderByPriorityAsc(Long accountId);
}
