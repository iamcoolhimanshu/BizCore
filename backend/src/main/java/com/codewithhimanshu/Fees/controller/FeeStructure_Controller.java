package com.codewithhimanshu.Fees.controller;

import com.codewithhimanshu.Fees.entity.FeeStructure_t;
import com.codewithhimanshu.Fees.entity.FeeStructureDealer_t;
import com.codewithhimanshu.Fees.service.FeeStructureService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/fees")
public class FeeStructure_Controller {

	@Autowired
	private FeeStructureService feeStructureService;

	@PostMapping("/structure/add")
	public ResponseEntity<?> createStructure(@RequestBody FeeStructure_t structure) {
		return ResponseEntity.ok(feeStructureService.createStructure(structure));
	}

	@GetMapping("/structure/getAll")
	public List<FeeStructure_t> getAllStructures() {
		return feeStructureService.getAllStructures();
	}

	@GetMapping("/structure/getActive")
	public List<FeeStructure_t> getActiveStructures() {
		return feeStructureService.getActiveStructures();
	}

	@GetMapping("/structure/get/{id}")
	public ResponseEntity<?> getStructureById(@PathVariable Long id) {
		FeeStructure_t s = feeStructureService.getStructureById(id);
		if (s != null)
			return ResponseEntity.ok(s);
		return ResponseEntity.notFound().build();
	}

	@PutMapping("/structure/update/{id}")
	public ResponseEntity<?> updateStructure(@PathVariable Long id, @RequestBody FeeStructure_t structure) {
		return ResponseEntity.ok(feeStructureService.updateStructure(id, structure));
	}

	@DeleteMapping("/structure/delete/{id}")
	public ResponseEntity<?> deleteStructure(@PathVariable Long id) {
		feeStructureService.deleteStructure(id);
		return ResponseEntity.ok("Fee structure deleted");
	}

	@PostMapping("/structure/dealer/add")
	public ResponseEntity<?> attachDealer(@RequestBody FeeStructureDealer_t attachment) {
		try {
			return ResponseEntity.ok(feeStructureService.attachDealerToStructure(attachment));
		} catch (RuntimeException e) {
			return ResponseEntity.badRequest().body(java.util.Map.of("message", e.getMessage()));
		}
	}

	@GetMapping("/structure/dealer/getAll")
	public List<FeeStructureDealer_t> getAllAttachments() {
		return feeStructureService.getAllAttachments();
	}

	@GetMapping("/structure/dealer/getByDealer/{dealerId}")
	public List<FeeStructureDealer_t> getAttachmentsByDealer(@PathVariable Long dealerId) {
		return feeStructureService.getAttachmentsByDealer(dealerId);
	}

	@GetMapping("/structure/dealer/getByStructure/{structureId}")
	public List<FeeStructureDealer_t> getAttachmentsByStructure(@PathVariable Long structureId) {
		return feeStructureService.getAttachmentsByStructure(structureId);
	}

	@PutMapping("/structure/dealer/update/{id}")
	public ResponseEntity<?> updateAttachment(@PathVariable Long id, @RequestBody FeeStructureDealer_t attachment) {
		return ResponseEntity.ok(feeStructureService.updateAttachment(id, attachment));
	}

	@DeleteMapping("/structure/dealer/detach/{id}")
	public ResponseEntity<?> detachDealer(@PathVariable Long id) {
		feeStructureService.detachDealer(id);
		return ResponseEntity.ok("Dealer detached from structure");
	}
}