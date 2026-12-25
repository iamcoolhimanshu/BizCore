package com.codewithhimanshu.demo.Services;

import com.codewithhimanshu.demo.Repository.CallsRepository;
import com.codewithhimanshu.demo.Entity.Calls;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;
import java.util.List;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
public class CallsService {

	@Autowired
	private CallsRepository Repository;

	@Autowired
	private AppUserServiceImpl appUserService;

	public Calls Savedata(Calls data) {
		Long accountId = appUserService.getLoggedInUserAccountId();

		if (accountId != null) {
			data.setAccountId(accountId);
		}
		return Repository.save(data);
	}

	public List<Calls> getdetails() {
		Long accountId = appUserService.getLoggedInUserAccountId();

		if (accountId == null) {
			return Repository.findAll();
		}
		return Repository.findByAccountId(accountId);
	}

	public List<Calls> getByLeadId(Integer leadId) {
		return Repository.findByLeadId(leadId);
	}

	public Calls getdetailsbyId(Integer id) {
		return Repository.findById(id).get();
	}

	public void delete_by_id(Integer id) {
		Repository.deleteById(id);
	}

	public Calls update(Calls data, Integer id) {
		Calls old = Repository.findById(id).get();
		old.setCall_type(data.getCall_type());
		old.setCall_owner(data.getCall_owner());
		old.setReminder(data.getReminder());
		old.setRelated_to(data.getRelated_to());
		old.setSubject(data.getSubject());
		old.setContact_name(data.getContact_name());
		old.setCall_date(data.getCall_date());
		old.setStatus(data.getStatus());
		old.setNotes(data.getNotes());
		old.setPhone(data.getPhone());
		old.setCall_purpose(data.getCall_purpose());
		old.setLeadId(data.getLeadId());
		return Repository.save(old);
	}
}