package com.codewithhimanshu.demo.Repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.codewithhimanshu.demo.Entity.LoyaltyProgram;

@Repository
public interface LoyaltyProgramRepository extends JpaRepository<LoyaltyProgram, Integer> {

	List<LoyaltyProgram> findByAccountId(Long accountId);

	@Query("SELECT l FROM LoyaltyProgram l WHERE l.contact_id = :contactId AND l.accountId = :accountId")
	Optional<LoyaltyProgram> findByContact_idAndAccountId(@Param("contactId") String contactId,
			@Param("accountId") Long accountId);

	@Query("SELECT l FROM LoyaltyProgram l WHERE l.loyalty_id = :loyaltyId AND l.accountId = :accountId")
	Optional<LoyaltyProgram> findByLoyalty_idAndAccountId(@Param("loyaltyId") String loyaltyId,
			@Param("accountId") Long accountId);
}