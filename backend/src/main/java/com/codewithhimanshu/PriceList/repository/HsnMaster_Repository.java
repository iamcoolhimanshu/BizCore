package com.codewithhimanshu.PriceList.repository;

import com.codewithhimanshu.PriceList.entity.HsnMaster_t;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface HsnMaster_Repository extends JpaRepository<HsnMaster_t, Long> {
    Optional<HsnMaster_t> findByHsnCodeAndIsActiveTrue(String hsnCode);
}
