package com.codewithhimanshu.demo.Controllers;

import com.codewithhimanshu.demo.DTO.LocatorTransactionRequest;
import com.codewithhimanshu.demo.Entity.InvOnhandLocatorBalance;
import com.codewithhimanshu.demo.Services.LocatorTransactionService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/locator-txn")
@CrossOrigin("*")
public class LocatorTransactionController {

	@Autowired
	private LocatorTransactionService txnService;

	@PostMapping("/grn")
	public ResponseEntity<InvOnhandLocatorBalance> grn(@RequestBody LocatorTransactionRequest req) {
		return ResponseEntity.ok(txnService.grn(req));
	}

	@PostMapping("/putaway")
	public ResponseEntity<Map<String, InvOnhandLocatorBalance>> putAway(@RequestBody LocatorTransactionRequest req) {
		return ResponseEntity.ok(txnService.putAway(req));
	}

	@PostMapping("/move-order")
	public ResponseEntity<Map<String, InvOnhandLocatorBalance>> moveOrder(@RequestBody LocatorTransactionRequest req) {
		return ResponseEntity.ok(txnService.moveOrder(req));
	}

	@PostMapping("/subinv-transfer")
	public ResponseEntity<Map<String, InvOnhandLocatorBalance>> subinvTransfer(
			@RequestBody LocatorTransactionRequest req) {
		return ResponseEntity.ok(txnService.subinventoryTransfer(req));
	}

	@PostMapping("/material-issue")
	public ResponseEntity<InvOnhandLocatorBalance> materialIssue(@RequestBody LocatorTransactionRequest req) {
		return ResponseEntity.ok(txnService.materialIssue(req));
	}

	@PostMapping("/material-receipt")
	public ResponseEntity<InvOnhandLocatorBalance> materialReceipt(@RequestBody LocatorTransactionRequest req) {
		return ResponseEntity.ok(txnService.materialReceipt(req));
	}

	@PostMapping("/adjustment-in")
	public ResponseEntity<InvOnhandLocatorBalance> adjustmentIn(@RequestBody LocatorTransactionRequest req) {
		return ResponseEntity.ok(txnService.adjustmentIn(req));
	}

	@PostMapping("/adjustment-out")
	public ResponseEntity<InvOnhandLocatorBalance> adjustmentOut(@RequestBody LocatorTransactionRequest req) {
		return ResponseEntity.ok(txnService.adjustmentOut(req));
	}
}