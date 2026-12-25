package com.codewithhimanshu.users.service;

import javax.validation.Valid;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;

import com.codewithhimanshu.exceptions.ResourceNotFoundException;
import com.codewithhimanshu.session.entity.AboutWork;
import com.codewithhimanshu.users.entity.Email;
import com.codewithhimanshu.users.entity1.AppUser;
import com.codewithhimanshu.users.repository.AboutWorkRepo;
import com.codewithhimanshu.utils.Constant;


@Service
public class AboutServiceImple implements AboutWorkService {

	@Autowired
	private AboutWorkRepo aboutworkrepo;
	
	@Autowired
	private BCryptPasswordEncoder bcryptEncoder;
	
	@Override
	public AboutWork adddata(AboutWork data) {
		// TODO Auto-generated method stub
	
		AboutWork a=new AboutWork();
		a.setId(data.getId());
		a.setName(data.getName());

		
		AppUser user =new AppUser();
		user.setChangePassw(data.getPassword());
		user.setEmail(data.getEmail());
//		user.setPhone(data.getMobile());
		

		
		AboutWork about=aboutworkrepo.save(a);
	
		
		return  about;
	}

	@Override
	public AboutWork updateById(Long id, @Valid AboutWork about) {
		AboutWork oldUser = aboutworkrepo.findById(id)
				.orElseThrow(() -> new ResourceNotFoundException(Constant.NOT_FOUND_EXCEPTION + " :" + id));
		oldUser.setName(about.getName());
		oldUser.setMobile(about.getMobile());
		oldUser.setEmail(about.getEmail());
		oldUser.setPassword(bcryptEncoder.encode(about.getPassword()));
		oldUser.setCompanyname(about.getCompanyname());
		oldUser.setPancard(about.getPancard());
		AboutWork updatedUser = aboutworkrepo.save(oldUser);
		return updatedUser;
	}
	
	@Override
	public AboutWork updateById2(Long id, @Valid AboutWork about) {
		AboutWork oldUser = aboutworkrepo.findById(id)
				.orElseThrow(() -> new ResourceNotFoundException(Constant.NOT_FOUND_EXCEPTION + " :" + id));
		
		oldUser.setCompanyname(about.getCompanyname());
		oldUser.setPancard(about.getPancard());
		AboutWork updatedUser = aboutworkrepo.save(oldUser);
		return updatedUser;
	}
	
	
	@Override
	public AboutWork updateById3(Long id, @Valid AboutWork about) {
		AboutWork oldUser = aboutworkrepo.findById(id)
				.orElseThrow(() -> new ResourceNotFoundException(Constant.NOT_FOUND_EXCEPTION + " :" + id));
		oldUser.setWorking(about.getWorking());		
		AboutWork updatedUser = aboutworkrepo.save(oldUser);
		return updatedUser;
	}
	

	@Override
	public AboutWork adddata(Email email) {
		// TODO Auto-generated method stub
		AboutWork a=new AboutWork();
		a.setId(email.getId());
		
		AboutWork about=aboutworkrepo.save(a);
		return about;
	}
}

