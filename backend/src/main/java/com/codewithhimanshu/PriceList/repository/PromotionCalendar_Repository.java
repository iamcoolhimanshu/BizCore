package com.codewithhimanshu.PriceList.repository;

import com.codewithhimanshu.PriceList.entity.PromotionCalendar_t;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface PromotionCalendar_Repository extends JpaRepository<PromotionCalendar_t, Long> {
    List<PromotionCalendar_t> findByAccountId(Long accountId);

    List<PromotionCalendar_t> findByIsActiveTrueAndStartDateLessThanEqualAndEndDateGreaterThanEqual(LocalDate onDate1, LocalDate onDate2);
}
