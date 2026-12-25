package com.codewithhimanshu.demo.Repository;

import com.codewithhimanshu.demo.Entity.BrandCategoryMapping;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface BrandCategoryMappingRepository extends JpaRepository<BrandCategoryMapping, Integer> {
    List<BrandCategoryMapping> findByAccountId(Long accountId);
    List<BrandCategoryMapping> findByAccountIdAndBrandId(Long accountId, Integer brandId);
    List<BrandCategoryMapping> findByAccountIdAndCategoryId(Long accountId, Integer categoryId);
    List<BrandCategoryMapping> findByAccountIdAndSubCategoryId(Long accountId, Integer subCategoryId);
}
