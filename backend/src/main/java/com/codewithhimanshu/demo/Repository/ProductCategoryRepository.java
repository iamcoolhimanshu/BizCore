package com.codewithhimanshu.demo.Repository;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import com.codewithhimanshu.demo.Entity.ProductCategory;

@Repository
public interface ProductCategoryRepository extends JpaRepository<ProductCategory, Integer> {
	List<ProductCategory> findByAccountId(Long accountId);

	List<ProductCategory> findByAccountIdAndStatus(Long accountId, String status);

	List<ProductCategory> findByAccountIdAndParentCategoryId(Long accountId, Integer parentCategoryId);

	List<ProductCategory> findByAccountIdAndCategoryLevel(Long accountId, Integer categoryLevel);

	List<ProductCategory> findByAccountIdAndCategoryType(Long accountId, String categoryType);

	List<ProductCategory> findByParentCategoryIdIsNull();

	List<ProductCategory> findByAccountIdAndParentCategoryIdIsNull(Long accountId);
}