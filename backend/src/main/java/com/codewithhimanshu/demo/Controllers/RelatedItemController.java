package com.codewithhimanshu.demo.Controllers;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.codewithhimanshu.demo.Entity.RelatedItem;
import com.codewithhimanshu.demo.Services.RelatedItemService;

@RestController
@RequestMapping("/related-item")
@CrossOrigin("*")
public class RelatedItemController {

	@Autowired
	private RelatedItemService Service;

	@PostMapping("")
	public RelatedItem Savedata(@RequestBody RelatedItem data) {
		return Service.Savedata(data);
	}

	@GetMapping("")
	public List<RelatedItem> getdetails(@RequestParam(required = false) String primaryItemCode,
			@RequestParam(required = false) String relationshipType, @RequestParam(required = false) String status) {
		if (primaryItemCode != null && !primaryItemCode.isEmpty())
			return Service.getByPrimaryItemCode(primaryItemCode);
		if (relationshipType != null && !relationshipType.isEmpty())
			return Service.getByRelationshipType(relationshipType);
		if (status != null && !status.isEmpty())
			return Service.getByStatus(status);
		return Service.getdetails();
	}

	@GetMapping("/{id}")
	public RelatedItem getdetailsbyId(@PathVariable Integer id) {
		return Service.getdetailsbyId(id);
	}

	@PutMapping("/{id}")
	public RelatedItem update(@RequestBody RelatedItem data, @PathVariable Integer id) {
		return Service.update(data, id);
	}

	@DeleteMapping("/{id}")
	public ResponseEntity<Map<String, String>> delete_by_id(@PathVariable Integer id) {
		Service.delete_by_id(id);
		Map<String, String> response = new HashMap<>();
		response.put("message", "Related Item mapping deleted successfully");
		return ResponseEntity.ok(response);
	}
}