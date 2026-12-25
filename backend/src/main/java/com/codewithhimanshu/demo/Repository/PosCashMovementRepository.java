package com.codewithhimanshu.demo.Repository;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import com.codewithhimanshu.demo.Entity.PosCashMovement;

@Repository
public interface PosCashMovementRepository extends JpaRepository<PosCashMovement, Integer> {

	List<PosCashMovement> findByAccountId(Long accountId);

	@Query("SELECT m FROM PosCashMovement m WHERE m.accountId = :accountId AND m.shift_id = :shiftId ORDER BY m.id ASC")
	List<PosCashMovement> findByAccountIdAndShiftId(@Param("accountId") Long accountId,
			@Param("shiftId") Integer shiftId);

	@Query("SELECT COALESCE(SUM(m.amount), 0) FROM PosCashMovement m WHERE m.accountId = :accountId AND m.shift_id = :shiftId AND m.movement_type = :type")
	Double sumByShiftAndType(@Param("accountId") Long accountId, @Param("shiftId") Integer shiftId,
			@Param("type") String type);
}