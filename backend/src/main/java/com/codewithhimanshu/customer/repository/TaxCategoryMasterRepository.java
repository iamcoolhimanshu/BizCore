package com.codewithhimanshu.customer.repository;

import com.codewithhimanshu.customer.entity.TaxCategoryMaster;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface TaxCategoryMasterRepository extends JpaRepository<TaxCategoryMaster, Long> {

    List<TaxCategoryMaster> findByActiveTrueOrderByDisplayOrderAscIdAsc();

    List<TaxCategoryMaster> findByCountryNameIgnoreCaseAndActiveTrueOrderByDisplayOrderAscIdAsc(String countryName);

    List<TaxCategoryMaster> findByCountryCodeIgnoreCaseAndActiveTrueOrderByDisplayOrderAscIdAsc(String countryCode);

    Optional<TaxCategoryMaster> findFirstByCategoryCodeIgnoreCaseAndCountryCodeIgnoreCase(String categoryCode, String countryCode);
}
