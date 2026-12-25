package com.codewithhimanshu.demo.Repository;

import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import com.codewithhimanshu.demo.Entity.SkuMaster;

@Repository
public interface SkuMasterRepository extends JpaRepository<SkuMaster, Integer> {

	List<SkuMaster> findByAccountId(Long accountId);

	List<SkuMaster> findByAccountIdAndSkuType(Long accountId, String skuType);

	Optional<SkuMaster> findBySkuCodeAndAccountId(String skuCode, Long accountId);

	boolean existsBySkuCodeAndAccountId(String skuCode, Long accountId);

	Optional<SkuMaster> findByItemCodeAndAccountId(String itemCode, Long accountId);
}
