package com.codewithhimanshu.fnd.repository1;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import com.codewithhimanshu.fnd.entity1.UserMenuAccess;

@Repository
public interface UserMenuAccessRepository extends JpaRepository<UserMenuAccess, Long> {

    List<UserMenuAccess> findByUserId(Long userId);

    Optional<UserMenuAccess> findByUserIdAndMenuId(Long userId, Long menuId);

    @Transactional
    @Modifying
    @Query("DELETE FROM UserMenuAccess u WHERE u.userId = :userId")
    void deleteByUserId(@Param("userId") Long userId);

    @Transactional
    @Modifying
    @Query("DELETE FROM UserMenuAccess u WHERE u.userId = :userId AND u.menuId = :menuId")
    void deleteByUserIdAndMenuId(@Param("userId") Long userId, @Param("menuId") Long menuId);
}
