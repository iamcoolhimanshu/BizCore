package com.codewithhimanshu.demo.Controllers;

import java.util.List;
import java.util.Map;
import java.util.HashMap;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.codewithhimanshu.demo.Entity.SkuMaster;
import com.codewithhimanshu.demo.Services.SkuMasterService;

@RestController
@RequestMapping("/sku-master")
@CrossOrigin("*")
public class SkuMasterController {

	@Autowired
	private SkuMasterService Service;

	@PostMapping("")
	public SkuMaster Savedata(@RequestBody SkuMaster data) {
		return Service.Savedata(data);
	}

	@GetMapping("")
	public List<SkuMaster> getdetails(@RequestParam(required = false) String skuType) {
		if (skuType != null && !skuType.isEmpty())
			return Service.getByType(skuType);
		return Service.getdetails();
	}

	@GetMapping("/{id}")
	public SkuMaster getdetailsbyId(@PathVariable Integer id) {
		return Service.getdetailsbyId(id);
	}

	@PutMapping("/{id}")
	public SkuMaster update(@RequestBody SkuMaster data, @PathVariable Integer id) {
		return Service.update(data, id);
	}

	@DeleteMapping("/{id}")
	public ResponseEntity<Map<String, String>> delete_by_id(@PathVariable Integer id) {
		Service.delete_by_id(id);
		Map<String, String> response = new HashMap<>();
		response.put("message", "SKU deleted successfully");
		return ResponseEntity.ok(response);
	}
}
