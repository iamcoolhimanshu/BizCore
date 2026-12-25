package com.codewithhimanshu.calendar.repository;

import com.codewithhimanshu.calendar.entity.Holiday;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface HolidayRepository extends JpaRepository<Holiday, Integer> {
	List<Holiday> findByAccountId(Long accountId);

	Optional<Holiday> findByHolidayDateAndAccountId(LocalDate date, Long accountId);

	boolean existsByHolidayDateAndAccountId(LocalDate date, Long accountId);

	@Query("SELECT CASE WHEN COUNT(h) > 0 THEN true ELSE false END FROM Holiday h " +
			"WHERE h.accountId = :accountId " +
			"AND (h.status IS NULL OR UPPER(h.status) = 'ACTIVE') " +
			"AND (h.holidayDate = :date OR (h.startDate IS NOT NULL AND h.endDate IS NOT NULL AND :date BETWEEN h.startDate AND h.endDate))")
	boolean existsActiveHolidayOnDate(@Param("date") LocalDate date, @Param("accountId") Long accountId);
}