package com.codewithhimanshu.Fees.controller;

import com.codewithhimanshu.Fees.entity.FeeInvoiceApproval_t;
import com.codewithhimanshu.Fees.service.FeeApprovalService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/fees")
public class FeeApproval_Controller {

	@Autowired
	private FeeApprovalService feeApprovalService;

	@GetMapping("/approval/getAll")
	public List<FeeInvoiceApproval_t> getAllApprovals() {
		return feeApprovalService.getAllApprovals();
	}

	@GetMapping("/approval/pending")
	public List<FeeInvoiceApproval_t> getPendingApprovals() {
		return feeApprovalService.getPendingApprovals();
	}

	@GetMapping("/approval/history/{invoiceId}")
	public List<FeeInvoiceApproval_t> getApprovalHistory(@PathVariable Long invoiceId) {
		return feeApprovalService.getApprovalHistoryForInvoice(invoiceId);
	}


	@PostMapping("/approval/submit/{invoiceId}")
	public ResponseEntity<?> submitForApproval(@PathVariable Long invoiceId,
			@RequestBody(required = false) Map<String, Object> body) {
		try {
			String submittedBy = body != null ? (String) body.get("submittedBy") : null;
			FeeInvoiceApproval_t approval = feeApprovalService.submitForApproval(invoiceId, submittedBy);
			return ResponseEntity.ok(approval);
		} catch (RuntimeException e) {
			return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
		}
	}


	@PutMapping("/approval/approve/{approvalId}")
	public ResponseEntity<?> approveInvoice(@PathVariable Long approvalId,
			@RequestBody(required = false) Map<String, Object> body) {
		try {
			String actionedBy = body != null ? (String) body.get("actionedBy") : null;
			String comments = body != null ? (String) body.get("comments") : null;
			return ResponseEntity.ok(feeApprovalService.approveInvoice(approvalId, actionedBy, comments));
		} catch (RuntimeException e) {
			return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
		}
	}


	@PutMapping("/approval/reject/{approvalId}")
	public ResponseEntity<?> rejectInvoice(@PathVariable Long approvalId,
			@RequestBody(required = false) Map<String, Object> body) {
		try {
			String actionedBy = body != null ? (String) body.get("actionedBy") : null;
			String comments = body != null ? (String) body.get("comments") : null;
			return ResponseEntity.ok(feeApprovalService.rejectInvoice(approvalId, actionedBy, comments));
		} catch (RuntimeException e) {
			return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
		}
	}


	@PutMapping("/approval/cancel/{approvalId}")
	public ResponseEntity<?> cancelApproval(@PathVariable Long approvalId,
			@RequestBody(required = false) Map<String, Object> body) {
		try {
			String actionedBy = body != null ? (String) body.get("actionedBy") : null;
			String comments = body != null ? (String) body.get("comments") : null;
			return ResponseEntity.ok(feeApprovalService.cancelApproval(approvalId, actionedBy, comments));
		} catch (RuntimeException e) {
			return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
		}
	}
}