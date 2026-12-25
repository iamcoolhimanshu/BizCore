package com.codewithhimanshu.demo.Controllers;

import java.util.List;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import com.codewithhimanshu.demo.Entity.ReplenishmentOrder;
import com.codewithhimanshu.demo.Services.ReplenishmentOrderService;

@RestController
@RequestMapping("/Replenishment")
@CrossOrigin("*")
public class ReplenishmentOrderController {

	@Autowired
	private ReplenishmentOrderService service;

	@PostMapping("")
	public ReplenishmentOrder save(@RequestBody ReplenishmentOrder data) {
		return service.save(data);
	}

	@GetMapping("")
	public List<ReplenishmentOrder> getAll() {
		return service.getAll();
	}

	@GetMapping("/{id}")
	public ReplenishmentOrder getById(@PathVariable Integer id) {
		return service.getById(id);
	}

	@PutMapping("/{id}")
	public ReplenishmentOrder update(@RequestBody ReplenishmentOrder data, @PathVariable Integer id) {
		return service.update(data, id);
	}

	@DeleteMapping("/{id}")
	public void delete(@PathVariable Integer id) {
		service.deleteById(id);
	}

	@GetMapping("/status/{status}")
	public List<ReplenishmentOrder> getByStatus(@PathVariable String status) {
		return service.getByStatus(status);
	}

	@PutMapping("/{id}/approve")
	public ReplenishmentOrder approve(@RequestBody ReplenishmentOrder data, @PathVariable Integer id) {
		data.setApprovalStatus("approved");
		return service.update(data, id);
	}

	@PutMapping("/{id}/reject")
	public ReplenishmentOrder reject(@RequestBody ReplenishmentOrder data, @PathVariable Integer id) {
		data.setApprovalStatus("rejected");
		return service.update(data, id);
	}

	@PutMapping("/{id}/dispatch")
	public ReplenishmentOrder dispatch(@RequestBody ReplenishmentOrder data, @PathVariable Integer id) {
		data.setDispatchStatus("dispatched");
		return service.update(data, id);
	}
}