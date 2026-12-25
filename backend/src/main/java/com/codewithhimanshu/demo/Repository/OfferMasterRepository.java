package com.codewithhimanshu.demo.Repository;

import com.codewithhimanshu.demo.Entity.OfferMaster;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.time.LocalDate;
import java.util.List;

@Repository
public interface OfferMasterRepository extends JpaRepository<OfferMaster, Integer> {
	List<OfferMaster> findByAccountId(Long accountId);

	List<OfferMaster> findByAccountIdAndStatus(Long accountId, String status);

	List<OfferMaster> findByAccountIdAndStatusAndStartDateLessThanEqualAndEndDateGreaterThanEqual(Long accountId,
			String status, LocalDate today1, LocalDate today2);
}