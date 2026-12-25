package com.codewithhimanshu.Billing.Controllers;

import java.util.List;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import com.codewithhimanshu.Billing.Entitys.ApprovalHistory_t;
import com.codewithhimanshu.Billing.Services.ApprovalHistory_Service;

@RequestMapping(value = "/ApprovalHistory")
@RestController
public class ApprovalHistory_Controller {

	@Autowired
	private ApprovalHistory_Service Service;

	@PostMapping("/ApprovalHistory")
	public ApprovalHistory_t Savedata(@RequestBody ApprovalHistory_t data) {
		ApprovalHistory_t save = Service.Savedata(data);
		return save;
	}

	@GetMapping("/ApprovalHistory")
	public List<ApprovalHistory_t> getdetails() {
		List<ApprovalHistory_t> get = Service.getdetails();
		return get;
	}

	@GetMapping("/ApprovalHistory/{id}")
	public ApprovalHistory_t getdetailsbyId(@PathVariable Long id) {
		ApprovalHistory_t get = Service.getdetailsbyId(id);
		return get;

	}

	@DeleteMapping("/ApprovalHistory/{id}")
	public void delete_by_id(@PathVariable Long id) {
		Service.delete_by_id(id);

	}

	@PutMapping("/ApprovalHistory/{id}")
	public ApprovalHistory_t update(@RequestBody ApprovalHistory_t data, @PathVariable Long id) {
		ApprovalHistory_t update = Service.update(data, id);
		return update;
	}
}