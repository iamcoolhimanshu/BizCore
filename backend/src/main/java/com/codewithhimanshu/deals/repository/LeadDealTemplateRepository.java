package com.codewithhimanshu.deals.repository;

import com.codewithhimanshu.deals.entity.LeadDealTemplate;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface LeadDealTemplateRepository extends JpaRepository<LeadDealTemplate, Long> {
	List<LeadDealTemplate> findByIsActiveTrue();
	List<LeadDealTemplate> findByTemplateTypeIgnoreCase(String templateType);
	List<LeadDealTemplate> findByTemplateTypeIgnoreCaseAndIsActiveTrue(String templateType);
	Optional<LeadDealTemplate> findByTemplateTypeIgnoreCaseAndIsDefaultTrue(String templateType);
}
