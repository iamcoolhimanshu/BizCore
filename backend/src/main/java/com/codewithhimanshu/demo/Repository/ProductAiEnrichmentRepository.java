package com.codewithhimanshu.demo.Repository;

import com.codewithhimanshu.demo.Entity.ProductAiEnrichment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ProductAiEnrichmentRepository extends JpaRepository<ProductAiEnrichment, Integer> {

	Optional<ProductAiEnrichment> findByProductIdAndAccountId(Integer productId, Long accountId);

	List<ProductAiEnrichment> findByAccountIdAndEnrichmentStatus(Long accountId, String status);

	boolean existsByProductIdAndAccountId(Integer productId, Long accountId);
}