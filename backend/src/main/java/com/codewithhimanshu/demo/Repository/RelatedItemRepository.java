package com.codewithhimanshu.demo.Repository;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import com.codewithhimanshu.demo.Entity.RelatedItem;

@Repository
public interface RelatedItemRepository extends JpaRepository<RelatedItem, Integer> {

	List<RelatedItem> findByAccountId(Long accountId);

	List<RelatedItem> findByAccountIdAndPrimaryItemCode(Long accountId, String primaryItemCode);

	List<RelatedItem> findByAccountIdAndRelationshipType(Long accountId, String relationshipType);

	List<RelatedItem> findByAccountIdAndStatus(Long accountId, String status);
}