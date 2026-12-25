package com.codewithhimanshu.partner.repository;

import com.codewithhimanshu.partner.entity.StoreMaster;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface StoreMasterRepository extends JpaRepository<StoreMaster, Long> {
	List<StoreMaster> findByStatusOrderByCreatedAtDesc(String status);

	List<StoreMaster> findAllByOrderByCreatedAtDesc();

	Optional<StoreMaster> findByStoreCode(String storeCode);

	List<StoreMaster> findByTerritoryOrderByCreatedAtDesc(String territory);

	List<StoreMaster> findByCityOrderByCreatedAtDesc(String city);
}