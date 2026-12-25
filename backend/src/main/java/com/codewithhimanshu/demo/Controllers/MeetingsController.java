package com.codewithhimanshu.demo.Controllers;

import java.util.List;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import org.springframework.beans.factory.annotation.*;
import com.codewithhimanshu.demo.Entity.Meetings;
import com.codewithhimanshu.demo.Services.MeetingsService;

@RequestMapping(value = "/Meetings")
@CrossOrigin("*")
@RestController
public class MeetingsController {
	@Autowired
	private MeetingsService Service;

	@Value("${projectPath}")
	private String projectPath;

	@PostMapping("")
	public Meetings Savedata(@RequestBody Meetings data) {
		return Service.Savedata(data);
	}

	@PutMapping("/{id}")
	public Meetings update(@RequestBody Meetings data, @PathVariable Integer id) {
		return Service.update(data, id);
	}

	@GetMapping("")
	public List<Meetings> getdetails() {
		return Service.getdetails();
	}

	@GetMapping("/{id}")
	public Meetings getdetailsbyId(@PathVariable Integer id) {
		return Service.getdetailsbyId(id);
	}

	@GetMapping("/by-lead/{leadId}")
	public List<Meetings> getByLeadId(@PathVariable Integer leadId) {
		return Service.getByLeadId(leadId);
	}

	@DeleteMapping("/{id}")
	public void delete_by_id(@PathVariable Integer id) {
		Service.delete_by_id(id);
	}
}