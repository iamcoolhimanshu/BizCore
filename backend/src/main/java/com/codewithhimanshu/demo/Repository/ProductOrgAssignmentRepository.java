package com.codewithhimanshu.demo.Repository;

import com.codewithhimanshu.demo.Entity.ProductOrgAssignment;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ProductOrgAssignmentRepository extends JpaRepository<ProductOrgAssignment, Long> {

	List<ProductOrgAssignment> findByProductId(Integer productId);

	List<ProductOrgAssignment> findByOrgId(Long orgId);

	Optional<ProductOrgAssignment> findByProductIdAndOrgId(Integer productId, Long orgId);

	boolean existsByProductIdAndOrgId(Integer productId, Long orgId);

	void deleteByProductIdAndOrgId(Integer productId, Long orgId);
}