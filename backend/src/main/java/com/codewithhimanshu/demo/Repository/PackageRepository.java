package com.codewithhimanshu.demo.Repository;

import com.codewithhimanshu.demo.Entity.Package_t;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface PackageRepository extends JpaRepository<Package_t, Long> {
    List<Package_t> findByAccountIdOrderByCreatedAtDesc(Long accountId);
}
