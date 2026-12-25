package com.codewithhimanshu.calendar.repository;

import com.codewithhimanshu.calendar.entity.CompanyCalendarMapping;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface CompanyCalendarMappingRepository extends JpaRepository<CompanyCalendarMapping, Long> {
    List<CompanyCalendarMapping> findByAccountIdOrderByIdDesc(Long accountId);
    List<CompanyCalendarMapping> findByCompanyIdAndAccountIdOrderByIdDesc(Integer companyId, Long accountId);
    List<CompanyCalendarMapping> findByCompanyIdOrderByIdDesc(Integer companyId);
    Optional<CompanyCalendarMapping> findFirstByCompanyIdAndIsDefaultTrueAndStatusOrderByIdDesc(Integer companyId, String status);
}
