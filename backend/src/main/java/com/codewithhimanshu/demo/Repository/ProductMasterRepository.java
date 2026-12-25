package com.codewithhimanshu.demo.Repository;

import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import com.codewithhimanshu.demo.Entity.ProductMaster;

@Repository
public interface ProductMasterRepository extends JpaRepository<ProductMaster, Integer> {
	List<ProductMaster> findByAccountId(Long accountId);

	Optional<ProductMaster> findByProductCode(String productCode);

	List<ProductMaster> findByAccountIdAndStatus(Long accountId, String status);

	List<ProductMaster> findByAccountIdAndCategoryId(Long accountId, Integer categoryId);

	List<ProductMaster> findByAccountIdAndSubCategoryId(Long accountId, Integer subCategoryId);

	List<ProductMaster> findByAccountIdAndSubSubCategoryId(Long accountId, Integer subSubCategoryId);

	List<ProductMaster> findByAccountIdAndBrandId(Long accountId, Integer brandId);

	List<ProductMaster> findByAccountIdAndProductType(Long accountId, String productType);

	List<ProductMaster> findByAccountIdAndIsActive(Long accountId, Boolean isActive);

	boolean existsByProductCodeAndAccountId(String productCode, Long accountId);
}