package com.codewithhimanshu.demo.Repository;

import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import com.codewithhimanshu.demo.Entity.Product;

@Repository
public interface ProductRepository extends JpaRepository<Product, Integer> {

	List<Product> findByAccountId(Long accountId);

	Optional<Product> findByProductCode(String productCode);

	List<Product> findByAccountIdAndStatus(Long accountId, String status);

	List<Product> findByAccountIdAndCategoryId(Long accountId, Integer categoryId);

	List<Product> findByAccountIdAndSubCategoryId(Long accountId, Integer subCategoryId);

	List<Product> findByAccountIdAndSubSubCategoryId(Long accountId, Integer subSubCategoryId);

	List<Product> findByAccountIdAndBrandId(Long accountId, Integer brandId);

	List<Product> findByAccountIdAndProductType(Long accountId, String productType);

	List<Product> findByAccountIdAndIsActive(Long accountId, Boolean isActive);

	boolean existsByProductCodeAndAccountId(String productCode, Long accountId);
	boolean existsByProductCodeIgnoreCaseAndAccountId(String productCode, Long accountId);
	boolean existsByProductCodeIgnoreCase(String productCode);

	boolean existsByProductNameIgnoreCaseAndAccountId(String productName, Long accountId);
	boolean existsByProductNameIgnoreCase(String productName);

	Optional<Product> findByAccountIdAndProductNameIgnoreCase(Long accountId, String productName);
	Optional<Product> findByProductNameIgnoreCase(String productName);
	Optional<Product> findByAccountIdAndProductCodeIgnoreCase(Long accountId, String productCode);
	Optional<Product> findByProductCodeIgnoreCase(String productCode);

	List<Product> findByIsFocusProductTrue();

	List<Product> findByIsNewLaunchTrueAndLaunchDateAfter(java.time.LocalDate after);

	List<Product> findByIsSeasonalTrue();

	List<Product> findByAccountIdAndIsFocusProductTrue(Long accountId);

	List<Product> findByAccountIdAndIsNewLaunchTrueAndLaunchDateAfter(Long accountId, java.time.LocalDate after);

	List<Product> findByAccountIdAndIsSeasonalTrue(Long accountId);

	List<Product> findByAccountIdOrderByCreatedAtDesc(Long accountId);

	List<Product> findByAccountIdAndImStatus(Long accountId, String imStatus);

	List<Product> findByAccountIdAndSubCategoryIgnoreCase(Long accountId, String subCategory);

	Optional<Product> findBySkuCodeAndAccountId(String skuCode, Long accountId);

	boolean existsBySkuCodeAndAccountId(String skuCode, Long accountId);

	@org.springframework.data.jpa.repository.Query("SELECT p FROM Product p WHERE " +
		"(:accountId IS NULL OR p.accountId = :accountId) AND " +
		"(:includeInactive = true OR p.isActive = true OR p.status = 'Active' OR p.imStatus = 'ACTIVE') AND " +
		"(:query IS NULL OR :query = '' OR " +
		" LOWER(p.productCode) LIKE LOWER(CONCAT('%', :query, '%')) OR " +
		" LOWER(p.productName) LIKE LOWER(CONCAT('%', :query, '%')) OR " +
		" LOWER(p.sku) LIKE LOWER(CONCAT('%', :query, '%')) OR " +
		" LOWER(p.skuCode) LIKE LOWER(CONCAT('%', :query, '%')) OR " +
		" LOWER(p.category) LIKE LOWER(CONCAT('%', :query, '%')) OR " +
		" LOWER(p.subCategory) LIKE LOWER(CONCAT('%', :query, '%')) OR " +
		" LOWER(p.description) LIKE LOWER(CONCAT('%', :query, '%'))) " +
		"ORDER BY p.id DESC")
	org.springframework.data.domain.Page<Product> searchProducts(
		@org.springframework.data.repository.query.Param("accountId") Long accountId,
		@org.springframework.data.repository.query.Param("query") String query,
		@org.springframework.data.repository.query.Param("includeInactive") boolean includeInactive,
		org.springframework.data.domain.Pageable pageable);
}