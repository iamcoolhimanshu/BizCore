package com.codewithhimanshu.currency.repository;

import com.codewithhimanshu.currency.entity.CurrencyMaster;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface CurrencyMasterRepository extends JpaRepository<CurrencyMaster, Long> {

	List<CurrencyMaster> findByAccountId(Long accountId);

	List<CurrencyMaster> findByAccountIdAndIsActive(Long accountId, Boolean isActive);

	Optional<CurrencyMaster> findByCodeIgnoreCaseAndAccountId(String code, Long accountId);

	Optional<CurrencyMaster> findByIsBaseCurrencyTrueAndAccountId(Long accountId);

	boolean existsByCodeIgnoreCaseAndAccountId(String code, Long accountId);

	boolean existsByCodeIgnoreCaseAndAccountIdAndIdNot(String code, Long accountId, Long id);
}