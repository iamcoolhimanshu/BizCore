package com.codewithhimanshu.userlist.service.impl;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.codewithhimanshu.userlist.entity.UserList;
import com.codewithhimanshu.userlist.repository.UserListRepository;
import com.codewithhimanshu.userlist.service.UserListService;
import com.codewithhimanshu.users.entity1.AppUser;
import com.codewithhimanshu.users.repository1.AppUserRepository;

@Service
public class UserListServiceImpl implements UserListService {
	
	@Autowired
	private UserListRepository userListRepository;
	
	@Autowired
	private AppUserRepository appUserRepository;

//	@Override
//	public UserList addToDb(UserList userList) {
//		UserList save = this.userListRepository.save(userList);
//		return save;
//	}
	
	@Override
	public UserList addToDb(UserList userList) {

	    AppUser user = new AppUser();

	    user.setUsername(userList.getUsername());
	    user.setFullName(userList.getName());
	    user.setEmail(userList.getEmail());
	    user.setUserPassw(userList.getPassword());

	    user.setActive(true);
	    user.setIsComplete(true);
	    user.setCreatedate(LocalDateTime.now());  

	    appUserRepository.save(user);
	    return userListRepository.save(userList);
	}

	@Override
	public UserList updateToDb(UserList userList) {
		UserList save = this.userListRepository.save(userList);
		return save;
	}

	@Override
	public UserList getOneById(Long id) {
		Optional<UserList> findById = this.userListRepository.findById(id);
		return findById.get();
	}

//	@Override
//	public List<UserList> getAllFromDb() {
//		List<UserList> findAll = this.userListRepository.findAll();
//		return findAll;
//	}
	
	@Override
	public List<UserList> getAllFromDb() {

	    List<AppUser> users = appUserRepository.findAll();
	    List<UserList> result = new java.util.ArrayList<>();

	    for(AppUser u : users){

	        UserList ul = new UserList();

	        ul.setId(u.getUserId());  
	        ul.setUser_id(String.valueOf(u.getUserId()));
	        ul.setName(u.getFullName());
	        ul.setUsername(u.getUsername());
	        ul.setEmail(u.getEmail());

	        result.add(ul);
	    }

	    return result;
	}

//	@Override
//	public void deleteFromDbById(Long id) {
//		this.userListRepository.deleteById(id);
//		System.out.println("Deletion success...");
//	}
	
	@Override
	public void deleteFromDbById(Long id) {

	    if(appUserRepository.existsById(id)){
	        appUserRepository.deleteById(id);
	    }
	}
}
