package com.realnet.demo.Repository;

import com.realnet.demo.Entity.LocatorStructureSegment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface LocatorStructureSegmentRepository extends JpaRepository<LocatorStructureSegment, Integer> {

	List<LocatorStructureSegment> findByStructureIdOrderBySegmentNoAsc(Integer structureId);

	void deleteByStructureId(Integer structureId);

	Optional<LocatorStructureSegment> findByStructureIdAndSegmentNo(Integer structureId, Integer segmentNo);
}