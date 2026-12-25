package com.codewithhimanshu.Billing.Services;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.codewithhimanshu.Billing.Entitys.ApprovalHistory_t;
import com.codewithhimanshu.Billing.Repositorys.ApprovalHistory_Repository;

@Service
public class ApprovalHistory_Service {

	@Autowired
	private ApprovalHistory_Repository Repository;

	public ApprovalHistory_t Savedata(ApprovalHistory_t data) {
		return Repository.save(data);
	}

	public List<ApprovalHistory_t> getdetails() {
		return (List<ApprovalHistory_t>) Repository.findAll();
	}

	public ApprovalHistory_t getdetailsbyId(Long id) {
		return Repository.findById(id).get();
	}

	public void delete_by_id(Long id) {
		Repository.deleteById(id);
	}

	public ApprovalHistory_t update(ApprovalHistory_t data, Long id) {
		ApprovalHistory_t old = Repository.findById(id).get();
		old.setDocument_type(data.getDocument_type());
		old.setDocument_id(data.getDocument_id());
		old.setActioned_by(data.getActioned_by());
		old.setAction(data.getAction());
		old.setComments(data.getComments());
		final ApprovalHistory_t test = Repository.save(old);
		return test;
	}
}