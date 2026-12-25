package com.codewithhimanshu.demo.Controllers;

import java.util.List;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import com.codewithhimanshu.demo.Entity.StockTransfer;
import com.codewithhimanshu.demo.Services.StockTransferService;

@RestController
@RequestMapping("/StockTransfer")
@CrossOrigin("*")
public class StockTransferController {

	@Autowired
	private StockTransferService service;

	@PostMapping("")
	public StockTransfer save(@RequestBody StockTransfer data) {
		return service.save(data);
	}

	@GetMapping("")
	public List<StockTransfer> getAll() {
		return service.getAll();
	}

	@GetMapping("/{id}")
	public StockTransfer getById(@PathVariable Integer id) {
		return service.getById(id);
	}

	@PutMapping("/{id}")
	public StockTransfer update(@RequestBody StockTransfer data, @PathVariable Integer id) {
		return service.update(data, id);
	}

	@DeleteMapping("/{id}")
	public void delete(@PathVariable Integer id) {
		service.deleteById(id);
	}

	@PutMapping("/{id}/dispatch")
	public StockTransfer dispatch(@RequestBody StockTransfer data, @PathVariable Integer id) {
		data.setStatus("dispatched");
		return service.update(data, id);
	}

	@PutMapping("/{id}/receive")
	public StockTransfer receive(@RequestBody StockTransfer data, @PathVariable Integer id) {
		data.setStatus("received");
		return service.update(data, id);
	}
}