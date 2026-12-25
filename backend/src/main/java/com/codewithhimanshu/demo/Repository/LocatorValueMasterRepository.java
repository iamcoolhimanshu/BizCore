package com.codewithhimanshu.demo.Repository;

import com.codewithhimanshu.demo.Entity.LocatorValueMaster;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface LocatorValueMasterRepository extends JpaRepository<LocatorValueMaster, Integer> {

	List<LocatorValueMaster> findBySegmentIdOrderBySortOrderAsc(Integer segmentId);

	List<LocatorValueMaster> findByStructureIdAndAccountId(Integer structureId, Long accountId);

	List<LocatorValueMaster> findBySegmentIdAndStatusOrderBySortOrderAsc(Integer segmentId, String status);

	Optional<LocatorValueMaster> findBySegmentIdAndValueCodeAndAccountId(Integer segmentId, String valueCode,
			Long accountId);

	List<LocatorValueMaster> findByAccountId(Long accountId);

	void deleteBySegmentId(Integer segmentId);
}