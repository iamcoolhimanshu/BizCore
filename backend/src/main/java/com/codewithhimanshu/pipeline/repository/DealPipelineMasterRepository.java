package com.codewithhimanshu.pipeline.repository;

import com.codewithhimanshu.pipeline.entity.DealPipelineMaster;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface DealPipelineMasterRepository extends JpaRepository<DealPipelineMaster, Long> {

	List<DealPipelineMaster> findAllByOrderByCreatedAtDesc();

	List<DealPipelineMaster> findByIsActiveTrue();

	Optional<DealPipelineMaster> findByBuCodeAndProductCodeAndIsActiveTrue(String buCode, String productCode);

	Optional<DealPipelineMaster> findByPipelineCode(String pipelineCode);

	boolean existsByPipelineCode(String pipelineCode);

	List<DealPipelineMaster> findByAccountIdOrderByCreatedAtDesc(Long accountId);

	List<DealPipelineMaster> findByAccountIdAndIsActiveTrue(Long accountId);

	Optional<DealPipelineMaster> findByBuCodeAndProductCodeAndIsActiveTrueAndAccountId(String buCode,
			String productCode, Long accountId);
}
