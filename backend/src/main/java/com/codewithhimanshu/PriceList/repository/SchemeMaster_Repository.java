package com.codewithhimanshu.PriceList.repository;

import com.codewithhimanshu.PriceList.entity.SchemeMaster_t;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface SchemeMaster_Repository extends JpaRepository<SchemeMaster_t, Long> {
    List<SchemeMaster_t> findByAccountId(Long accountId);

    Optional<SchemeMaster_t> findBySchemeCode(String schemeCode);

    List<SchemeMaster_t> findByIsActiveTrueAndValidFromLessThanEqualAndProductId(LocalDate onDate, Long productId);

    List<SchemeMaster_t> findByIsActiveTrueAndValidFromLessThanEqualAndProductCategory(LocalDate onDate, String productCategory);

    List<SchemeMaster_t> findByIsActiveTrueAndSchemeType(String schemeType);
}
