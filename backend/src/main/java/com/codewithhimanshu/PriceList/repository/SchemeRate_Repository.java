package com.codewithhimanshu.PriceList.repository;

import com.codewithhimanshu.PriceList.entity.SchemeRate_t;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface SchemeRate_Repository extends JpaRepository<SchemeRate_t, Long> {
    List<SchemeRate_t> findBySchemeIdOrderBySlabFromAsc(Long schemeId);

    void deleteBySchemeId(Long schemeId);
}
