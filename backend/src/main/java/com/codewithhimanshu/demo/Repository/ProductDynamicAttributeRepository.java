package com.codewithhimanshu.demo.Repository;

import com.codewithhimanshu.demo.Entity.ProductDynamicAttribute;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Repository
public interface ProductDynamicAttributeRepository extends JpaRepository<ProductDynamicAttribute, Integer> {

	List<ProductDynamicAttribute> findByProductIdOrderByDisplayOrderAsc(Integer productId);

	List<ProductDynamicAttribute> findByProductIdAndIsFilterableTrue(Integer productId);

	@Modifying
	@Transactional
	@Query("DELETE FROM ProductDynamicAttribute p WHERE p.productId = :productId")
	void deleteByProductId(Integer productId);

	@Query("SELECT DISTINCT p.attrKey FROM ProductDynamicAttribute p WHERE p.accountId = :accountId AND p.isFilterable = true")
	List<String> findDistinctFilterableKeysByAccountId(Long accountId);
}