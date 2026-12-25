package com.codewithhimanshu.demo.Repository;

import com.codewithhimanshu.demo.Entity.ProductSchemaDefinition;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ProductSchemaDefinitionRepository extends JpaRepository<ProductSchemaDefinition, Integer> {

	Optional<ProductSchemaDefinition> findByAccountIdAndCategoryKey(Long accountId, String categoryKey);

	List<ProductSchemaDefinition> findByAccountIdAndIsActiveTrue(Long accountId);

	boolean existsByAccountIdAndCategoryKey(Long accountId, String categoryKey);
}