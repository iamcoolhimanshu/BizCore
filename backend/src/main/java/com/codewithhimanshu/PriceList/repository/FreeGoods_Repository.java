package com.codewithhimanshu.PriceList.repository;

import com.codewithhimanshu.PriceList.entity.FreeGoods_t;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface FreeGoods_Repository extends JpaRepository<FreeGoods_t, Long> {
    List<FreeGoods_t> findByAccountId(Long accountId);

    List<FreeGoods_t> findBySchemeId(Long schemeId);

    List<FreeGoods_t> findByBuyProductIdAndIsActiveTrueAndValidFromLessThanEqual(Long buyProductId, LocalDate onDate);
}
