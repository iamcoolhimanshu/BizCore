package com.codewithhimanshu.templates.repository;

import com.codewithhimanshu.templates.entity.EmailTemplate;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface EmailTemplateRepository extends JpaRepository<EmailTemplate, Long> {
	List<EmailTemplate> findAllByOrderByCreatedAtDesc();

	List<EmailTemplate> findByIsFavoriteTrue();

	List<EmailTemplate> findByCreatedBy(String createdBy);

	List<EmailTemplate> findByIsPublicTrue();

	List<EmailTemplate> findByIsSharedTrue();

	List<EmailTemplate> findByModule(String module);

	List<EmailTemplate> findByTemplateType(String templateType);

	List<EmailTemplate> findByTemplateNameContainingIgnoreCase(String name);

	List<EmailTemplate> findByAccountIdOrderByCreatedAtDesc(Long accountId);

	List<EmailTemplate> findByAccountIdAndIsFavoriteTrue(Long accountId);

	List<EmailTemplate> findByAccountIdAndIsPublicTrue(Long accountId);

	List<EmailTemplate> findByAccountIdAndIsSharedTrue(Long accountId);

	List<EmailTemplate> findByAccountIdAndModule(Long accountId, String module);

	List<EmailTemplate> findByAccountIdAndTemplateType(Long accountId, String templateType);

	List<EmailTemplate> findByAccountIdAndTemplateNameContainingIgnoreCase(Long accountId, String name);
}