package com.codewithhimanshu.demo.Services;

import com.codewithhimanshu.demo.Repository.MeetingsRepository;
import com.codewithhimanshu.demo.Entity.Meetings;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;
import java.util.List;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
public class MeetingsService {

	@Autowired
	private MeetingsRepository Repository;

	@Autowired
	private AppUserServiceImpl appUserService;

	public Meetings Savedata(Meetings data) {
		Long accountId = appUserService.getLoggedInUserAccountId();
		if (accountId != null) {
			data.setAccountId(accountId);
		}
		return Repository.save(data);
	}

	public List<Meetings> getdetails() {
		Long accountId = appUserService.getLoggedInUserAccountId();

		if (accountId == null) {
			return Repository.findAll();
		}
		return Repository.findByAccountId(accountId);
	}

	public List<Meetings> getByLeadId(Integer leadId) {
		return Repository.findByLeadId(leadId);
	}

	public Meetings getdetailsbyId(Integer id) {
		return Repository.findById(id).orElse(null);
	}

	public void delete_by_id(Integer id) {
		Repository.deleteById(id);
	}

	public Meetings update(Meetings data, Integer id) {
		Meetings old = Repository.findById(id).orElse(null);
		if (old == null)
			return data;
		if (data.getTitle() != null)
			old.setTitle(data.getTitle());
		if (data.getMeeting_type() != null)
			old.setMeeting_type(data.getMeeting_type());
		if (data.getMeeting_date() != null)
			old.setMeeting_date(data.getMeeting_date());
		if (data.getDuration() != null)
			old.setDuration(data.getDuration());
		if (data.getLocation() != null)
			old.setLocation(data.getLocation());
		if (data.getNotes() != null)
			old.setNotes(data.getNotes());
		if (data.getContact() != null)
			old.setContact(data.getContact());
		if (data.getPresales() != null)
			old.setPresales(data.getPresales());
		if (data.getStatus() != null)
			old.setStatus(data.getStatus());
		if (data.getLeadId() != null)
			old.setLeadId(data.getLeadId());
		return Repository.save(old);
	}
}