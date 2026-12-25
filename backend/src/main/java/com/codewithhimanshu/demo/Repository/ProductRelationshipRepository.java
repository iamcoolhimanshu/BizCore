package com.codewithhimanshu.demo.Repository;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import com.codewithhimanshu.demo.Entity.ProductRelationship;

@Repository
public interface ProductRelationshipRepository extends JpaRepository<ProductRelationship, Integer> {
	List<ProductRelationship> findByAccountId(Long accountId);

	List<ProductRelationship> findByParentProductId(Integer parentProductId);

	List<ProductRelationship> findByChildProductId(Integer childProductId);

	List<ProductRelationship> findByAccountIdAndParentProductId(Long accountId, Integer parentProductId);

	List<ProductRelationship> findByAccountIdAndRelationshipType(Long accountId, String relationshipType);

	List<ProductRelationship> findByParentProductIdAndRelationshipType(Integer parentProductId,
			String relationshipType);

	List<ProductRelationship> findByParentProductIdAndRelationshipTypeAndStatus(Integer parentProductId,
			String relationshipType, String status);

	List<ProductRelationship> findByParentProductIdAndStatusOrderByPriorityAscSequenceAsc(Integer parentProductId,
			String status);
}
