package com.codewithhimanshu.users.repository1;

import java.util.Date;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import com.codewithhimanshu.users.entity1.AppUser;
import com.codewithhimanshu.users.entity1.AppUserSessions;
import com.codewithhimanshu.users.entity1.AppUserSessionsCompositeKey;

@Repository
public interface AppUserSessionsRepository extends JpaRepository<AppUserSessions, AppUserSessionsCompositeKey> {

	List<AppUserSessions> findByUserId(AppUser userId);

	@Query("SELECT s FROM AppUserSessions s WHERE s.sessionId = :sessionId")
	AppUserSessions findBySessionId(@Param("sessionId") String sessionId);

	@Query("SELECT s FROM AppUserSessions s WHERE s.userId.userId = :userId AND (s.active IS NULL OR s.active = true) AND s.logouttime IS NULL ORDER BY s.logintime DESC")
	List<AppUserSessions> findActiveSessionsByUserId(@Param("userId") Long userId);

	@Query("SELECT COUNT(s) FROM AppUserSessions s WHERE s.userId.userId = :userId AND (s.active IS NULL OR s.active = true) AND s.logouttime IS NULL")
	long countActiveSessionsByUserId(@Param("userId") Long userId);

	@Modifying
	@Transactional
	@Query("UPDATE AppUserSessions s SET s.active = false, s.logouttime = :now, s.revokedAt = :now, s.revokedBy = :revokedBy WHERE s.userId.userId = :userId AND (s.active IS NULL OR s.active = true)")
	int revokeAllSessionsForUser(@Param("userId") Long userId, @Param("now") Date now, @Param("revokedBy") String revokedBy);

	@Modifying
	@Transactional
	@Query("UPDATE AppUserSessions s SET s.active = false, s.logouttime = :now, s.revokedAt = :now, s.revokedBy = :revokedBy WHERE s.userId.userId = :userId AND s.sessionId = :sessionId")
	int revokeSingleSession(@Param("userId") Long userId, @Param("sessionId") String sessionId, @Param("now") Date now, @Param("revokedBy") String revokedBy);
}
