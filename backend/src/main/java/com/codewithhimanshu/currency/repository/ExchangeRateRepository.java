package com.codewithhimanshu.currency.repository;

import com.codewithhimanshu.currency.entity.ExchangeRate;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface ExchangeRateRepository extends JpaRepository<ExchangeRate, Long> {

	List<ExchangeRate> findByAccountId(Long accountId);

	// Active rate = status 'ACTIVE' (or expiredAt is null), on or before today
	@Query("SELECT e FROM ExchangeRate e WHERE UPPER(e.fromCurrency) = UPPER(:from) AND UPPER(e.toCurrency) = UPPER(:to) "
			+ "AND (e.accountId = :accountId OR e.accountId IS NULL) AND (e.status IS NULL OR e.status = 'ACTIVE') "
			+ "AND e.expiredAt IS NULL AND (e.effectiveFrom IS NULL OR e.effectiveFrom <= :today) "
			+ "ORDER BY e.effectiveFrom DESC, e.effectiveDate DESC")
	Optional<ExchangeRate> findActiveRate(@Param("from") String fromCurrency, @Param("to") String toCurrency,
			@Param("accountId") Long accountId, @Param("today") LocalDate today);

	// Overlapping active rate query for duplicate validation
	@Query("SELECT e FROM ExchangeRate e WHERE UPPER(e.fromCurrency) = UPPER(:from) AND UPPER(e.toCurrency) = UPPER(:to) "
			+ "AND (e.accountId = :accountId OR e.accountId IS NULL) AND (e.status IS NULL OR e.status = 'ACTIVE') "
			+ "AND (:id IS NULL OR e.id <> :id) "
			+ "AND ((:effFrom IS NULL AND :effTo IS NULL) OR "
			+ "     (e.effectiveFrom IS NULL AND e.effectiveTo IS NULL) OR "
			+ "     ((:effFrom IS NULL OR e.effectiveTo IS NULL OR e.effectiveTo >= :effFrom) AND "
			+ "      (:effTo IS NULL OR e.effectiveFrom IS NULL OR e.effectiveFrom <= :effTo)))")
	List<ExchangeRate> findOverlappingActiveRates(@Param("from") String fromCurrency, @Param("to") String toCurrency,
			@Param("accountId") Long accountId, @Param("effFrom") LocalDate effFrom, @Param("effTo") LocalDate effTo,
			@Param("id") Long id);

	// Point-in-time rate on a historical transaction date
	@Query("SELECT e FROM ExchangeRate e WHERE UPPER(e.fromCurrency) = UPPER(:from) AND UPPER(e.toCurrency) = UPPER(:to) "
			+ "AND (e.accountId = :accountId OR e.accountId IS NULL) "
			+ "AND (e.effectiveFrom IS NULL OR e.effectiveFrom <= :txDate) "
			+ "AND (e.effectiveTo IS NULL OR e.effectiveTo >= :txDate) "
			+ "ORDER BY e.effectiveFrom DESC, e.effectiveDate DESC")
	List<ExchangeRate> findRatesOnDate(@Param("from") String fromCurrency, @Param("to") String toCurrency,
			@Param("accountId") Long accountId, @Param("txDate") LocalDate txDate);

	// History for audit/reporting
	@Query("SELECT e FROM ExchangeRate e WHERE UPPER(e.fromCurrency) = UPPER(:from) AND UPPER(e.toCurrency) = UPPER(:to) "
			+ "AND (e.accountId = :accountId OR e.accountId IS NULL) ORDER BY e.effectiveFrom DESC, e.effectiveDate DESC")
	List<ExchangeRate> findHistory(@Param("from") String fromCurrency, @Param("to") String toCurrency,
			@Param("accountId") Long accountId);
}