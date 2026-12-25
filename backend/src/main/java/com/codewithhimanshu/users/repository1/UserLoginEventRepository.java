package com.codewithhimanshu.users.repository1;

import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.codewithhimanshu.users.entity1.UserLoginEvent;

@Repository
public interface UserLoginEventRepository extends JpaRepository<UserLoginEvent, Long> {

	Page<UserLoginEvent> findByUserIdOrderByLoginTimestampDesc(Long userId, Pageable pageable);

	List<UserLoginEvent> findTop15ByOrderByLoginTimestampDesc();

	List<UserLoginEvent> findTop15ByAccountIdOrderByLoginTimestampDesc(Long accountId);

	UserLoginEvent findTop1ByUserIdAndStatusOrderByLoginTimestampDesc(Long userId, String status);
}
