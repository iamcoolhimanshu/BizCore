package com.codewithhimanshu.users.repository;

import com.codewithhimanshu.users.entity.UserOrgAssignment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface UserOrgAssignmentRepository extends JpaRepository<UserOrgAssignment, Long> {

	List<UserOrgAssignment> findByUserId(Long userId);

	List<UserOrgAssignment> findByAccountId(Long accountId);

	boolean existsByUserIdAndAccountId(Long userId, Long accountId);

	@Query("SELECT u.accountId FROM UserOrgAssignment u WHERE u.userId = :userId")
	List<Long> findAccountIdsByUserId(Long userId);

	@Query("SELECT u.userId FROM UserOrgAssignment u WHERE u.accountId = :accountId")
	List<Long> findUserIdsByAccountId(Long accountId);

	void deleteByUserIdAndAccountId(Long userId, Long accountId);
}
