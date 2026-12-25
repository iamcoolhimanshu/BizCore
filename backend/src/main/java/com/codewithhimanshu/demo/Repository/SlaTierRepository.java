package com.codewithhimanshu.demo.Repository;

import com.codewithhimanshu.demo.Entity.SlaTier;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface SlaTierRepository extends JpaRepository<SlaTier, Integer> {
    List<SlaTier> findByAccountId(Long accountId);
    List<SlaTier> findByAccountIdAndStatus(Long accountId, String status);
    boolean existsByAccountIdAndTierCodeIgnoreCase(Long accountId, String tierCode);
    boolean existsByTierCodeIgnoreCase(String tierCode);
    Optional<SlaTier> findByAccountIdAndTierCodeIgnoreCase(Long accountId, String tierCode);
    Optional<SlaTier> findByTierCodeIgnoreCase(String tierCode);
}
