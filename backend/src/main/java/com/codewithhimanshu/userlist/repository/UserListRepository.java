package com.codewithhimanshu.userlist.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.codewithhimanshu.userlist.entity.UserList;

public interface UserListRepository extends JpaRepository<UserList, Long> {

}
