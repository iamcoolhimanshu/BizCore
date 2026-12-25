package com.codewithhimanshu.Fees.controller;

import com.codewithhimanshu.Fees.entity.FeeInvoice_t;
import com.codewithhimanshu.Fees.entity.FeeType_t;
import com.codewithhimanshu.Fees.service.Fees_Service;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/fees")
public class Fees_Controller {

	@Autowired
	private Fees_Service feesService;

	@PostMapping("/type/add")
	public ResponseEntity<?> createFeeType(@RequestBody FeeType_t feeType) {
		return ResponseEntity.ok(feesService.saveFeeType(feeType));
	}

	@GetMapping("/type/getAll")
	public List<FeeType_t> getAllFeeTypes() {
		return feesService.getAllFeeTypes();
	}

	@GetMapping("/type/get/{id}")
	public ResponseEntity<?> getFeeTypeById(@PathVariable Long id) {
		FeeType_t ft = feesService.getFeeTypeById(id);
		if (ft != null)
			return ResponseEntity.ok(ft);
		return ResponseEntity.notFound().build();
	}

	@PutMapping("/type/update/{id}")
	public ResponseEntity<?> updateFeeType(@PathVariable Long id, @RequestBody FeeType_t feeType) {
		return ResponseEntity.ok(feesService.updateFeeType(id, feeType));
	}

	@DeleteMapping("/type/delete/{id}")
	public ResponseEntity<?> deleteFeeType(@PathVariable Long id) {
		feesService.deleteFeeType(id);
		return ResponseEntity.ok("Fee type deleted");
	}

	// ─── Fee Invoice Endpoints ────────────────────────────────────────────────

	@PostMapping("/invoice/add")
	public ResponseEntity<?> generateInvoice(@RequestBody FeeInvoice_t invoice) {
		return ResponseEntity.ok(feesService.generateInvoice(invoice));
	}

	@GetMapping("/invoice/getAll")
	public List<FeeInvoice_t> getAllInvoices() {
		return feesService.getAllInvoices();
	}

	@GetMapping("/invoice/get/{id}")
	public ResponseEntity<?> getInvoiceById(@PathVariable Long id) {
		FeeInvoice_t inv = feesService.getInvoiceById(id);
		if (inv != null)
			return ResponseEntity.ok(inv);
		return ResponseEntity.notFound().build();
	}

	@GetMapping("/invoice/getByStatus/{status}")
	public List<FeeInvoice_t> getByStatus(@PathVariable String status) {
		return feesService.getInvoicesByStatus(status);
	}

	@GetMapping("/invoice/getByEntity")
	public List<FeeInvoice_t> getByEntity(@RequestParam Long entityId, @RequestParam String entityType) {
		return feesService.getInvoicesByEntity(entityId, entityType);
	}

	@PutMapping("/invoice/pay/{id}")
	public ResponseEntity<?> recordPayment(@PathVariable Long id, @RequestBody Map<String, Object> body) {
		Double amount = Double.parseDouble(body.get("paidAmount").toString());
		String mode = body.getOrDefault("paymentMode", "CASH").toString();
		String remarks = body.getOrDefault("remarks", "").toString();
		return ResponseEntity.ok(feesService.recordPayment(id, amount, mode, remarks));
	}

	@PutMapping("/invoice/cancel/{id}")
	public ResponseEntity<?> cancelInvoice(@PathVariable Long id) {
		return ResponseEntity.ok(feesService.cancelInvoice(id));
	}

	@GetMapping("/invoice/outstanding")
	public ResponseEntity<?> getTotalOutstanding() {
		return ResponseEntity.ok(Map.of("totalOutstanding", feesService.getTotalOutstanding()));
	}
}