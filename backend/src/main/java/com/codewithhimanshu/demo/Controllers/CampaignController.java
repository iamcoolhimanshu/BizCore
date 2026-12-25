package com.codewithhimanshu.demo.Controllers;

import java.util.List;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import org.springframework.beans.factory.annotation.*;
import com.codewithhimanshu.demo.Entity.Campaign;
import com.codewithhimanshu.demo.Services.CampaignService;

@RequestMapping(value = "/Campaign")
@CrossOrigin("*")
@RestController
public class CampaignController {
	@Autowired
	private CampaignService Service;

	@Value("${projectPath}")
	private String projectPath;

	@PostMapping("")
	public Campaign Savedata(@RequestBody Campaign data) {
		return Service.Savedata(data);
	}

	@PutMapping("/{id}")
	public Campaign update(@RequestBody Campaign data, @PathVariable Integer id) {
		return Service.update(data, id);
	}

	@GetMapping("")
	public List<Campaign> getdetails() {
		return Service.getdetails();
	}

	@GetMapping("/{id}")
	public Campaign getdetailsbyId(@PathVariable Integer id) {
		return Service.getdetailsbyId(id);
	}

	@GetMapping("/by-lead/{leadId}")
	public List<Campaign> getByLeadId(@PathVariable Integer leadId) {
		return Service.getByLeadId(leadId);
	}

	@DeleteMapping("/{id}")
	public void delete_by_id(@PathVariable Integer id) {
		Service.delete_by_id(id);
	}
}