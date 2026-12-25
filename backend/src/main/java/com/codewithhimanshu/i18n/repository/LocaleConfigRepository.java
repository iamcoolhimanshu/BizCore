package com.codewithhimanshu.i18n.repository;

import com.codewithhimanshu.i18n.entity.LocaleConfig;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface LocaleConfigRepository extends JpaRepository<LocaleConfig, Long> {

	List<LocaleConfig> findByAccountId(Long accountId);

	List<LocaleConfig> findByAccountIdAndIsActive(Long accountId, Boolean isActive);

	Optional<LocaleConfig> findByIsDefaultTrueAndAccountId(Long accountId);

	boolean existsByLocaleCodeAndAccountId(String localeCode, Long accountId);
}
