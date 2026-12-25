package com.codewithhimanshu.leadscraping.repository;

import com.codewithhimanshu.leadscraping.entity.PublicFormKey;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface PublicFormKeyRepository extends JpaRepository<PublicFormKey, Long> {

	Optional<PublicFormKey> findByFormKeyAndActiveTrue(String formKey);

	List<PublicFormKey> findByOrgIdOrderByCreatedAtDesc(Long orgId);

	boolean existsByFormKey(String formKey);
}