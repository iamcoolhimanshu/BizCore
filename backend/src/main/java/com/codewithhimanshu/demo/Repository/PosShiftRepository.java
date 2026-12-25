package com.codewithhimanshu.demo.Repository;

import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import com.codewithhimanshu.demo.Entity.PosShift;

@Repository
public interface PosShiftRepository extends JpaRepository<PosShift, Integer> {

	List<PosShift> findByAccountId(Long accountId);

	@Query("SELECT s FROM PosShift s WHERE s.accountId = :accountId AND s.status = 'Open' ORDER BY s.id DESC")
	List<PosShift> findOpenShiftByAccountId(@Param("accountId") Long accountId);

	@Query("SELECT s FROM PosShift s WHERE s.accountId = :accountId AND s.pos_terminal_id = :terminalId AND s.status = 'Open'")
	Optional<PosShift> findOpenShiftForTerminal(@Param("accountId") Long accountId,
			@Param("terminalId") String terminalId);

	@Query("SELECT s FROM PosShift s WHERE s.accountId = :accountId ORDER BY s.id DESC")
	List<PosShift> findAllByAccountIdDesc(@Param("accountId") Long accountId);
}