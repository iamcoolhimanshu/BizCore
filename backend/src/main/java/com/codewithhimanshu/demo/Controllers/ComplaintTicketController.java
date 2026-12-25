package com.codewithhimanshu.demo.Controllers;

import java.util.List;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import com.codewithhimanshu.demo.Entity.ComplaintTicket;
import com.codewithhimanshu.demo.Services.ComplaintTicketService;

@RestController
@RequestMapping("/ComplaintTicket")
@CrossOrigin("*")
public class ComplaintTicketController {

	@Autowired
	private ComplaintTicketService service;

	@PostMapping("")
	public ComplaintTicket save(@RequestBody ComplaintTicket data) {
		return service.savedata(data);
	}

	@GetMapping("")
	public List<ComplaintTicket> getAll() {
		return service.getAll();
	}

	@GetMapping("/{id}")
	public ComplaintTicket getById(@PathVariable Integer id) {
		return service.getById(id);
	}

	@PutMapping("/{id}")
	public ComplaintTicket update(@RequestBody ComplaintTicket data, @PathVariable Integer id) {
		return service.update(data, id);
	}

	@DeleteMapping("/{id}")
	public void delete(@PathVariable Integer id) {
		service.deleteById(id);
	}
}
