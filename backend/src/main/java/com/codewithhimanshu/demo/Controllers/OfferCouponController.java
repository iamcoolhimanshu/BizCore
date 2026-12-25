package com.codewithhimanshu.demo.Controllers;

import com.codewithhimanshu.demo.Entity.CouponAuditLog;
import com.codewithhimanshu.demo.Entity.OfferCoupon;
import com.codewithhimanshu.demo.Services.OfferCouponService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/OfferCoupon")
@CrossOrigin("*")
public class OfferCouponController {

	@Autowired
	private OfferCouponService service;

	@GetMapping("")
	public ResponseEntity<List<OfferCoupon>> getAll() {
		return ResponseEntity.ok(service.getAll());
	}

	@PostMapping("")
	public ResponseEntity<?> create(@RequestBody OfferCoupon data) {
		try {
			return ResponseEntity.ok(service.savedata(data));
		} catch (IllegalArgumentException ex) {
			return ResponseEntity.unprocessableEntity().body(Map.of("message", ex.getMessage()));
		}
	}

	@GetMapping("/{id}")
	public ResponseEntity<?> getById(@PathVariable Integer id) {
		OfferCoupon c = service.getById(id);
		if (c == null)
			return ResponseEntity.notFound().build();
		return ResponseEntity.ok(c);
	}

	@PutMapping("/{id}")
	public ResponseEntity<?> update(@RequestBody OfferCoupon data, @PathVariable Integer id) {
		try {
			return ResponseEntity.ok(service.update(data, id));
		} catch (IllegalArgumentException ex) {
			return ResponseEntity.unprocessableEntity().body(Map.of("message", ex.getMessage()));
		}
	}

	@DeleteMapping("/{id}")
	public ResponseEntity<Map<String, String>> delete(@PathVariable Integer id) {
		service.deleteById(id);
		return ResponseEntity.ok(Map.of("message", "Offer deleted successfully"));
	}

	@GetMapping("/check-code")
	public ResponseEntity<Map<String, Boolean>> checkCode(@RequestParam String code,
			@RequestParam(required = false, defaultValue = "0") Integer excludeId) {
		if (code == null || code.isBlank())
			return ResponseEntity.badRequest().build();
		boolean exists = service.isCodeTaken(code.trim(), excludeId);
		return ResponseEntity.ok(Map.of("exists", exists));
	}

	@PostMapping("/generate-code")
	public ResponseEntity<?> generateCode(@RequestBody(required = false) Map<String, Object> body) {
		try {
			int length = 10;
			if (body != null && body.containsKey("length")) {
				try {
					length = Integer.parseInt(body.get("length").toString());
				} catch (NumberFormatException ignored) {
				}
			}
			String code = service.generateSecureCode(length);
			return ResponseEntity.ok(Map.of("code", code));
		} catch (RuntimeException ex) {

			return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(Map.of("message", ex.getMessage()));
		}
	}

	@PostMapping("/validate")
	public ResponseEntity<?> validate(@RequestBody Map<String, String> body) {
		String couponCode = body.get("coupon_code");
		if (couponCode == null || couponCode.isBlank())
			return ResponseEntity.badRequest().body(Map.of("message", "coupon_code is required."));
		try {
			return ResponseEntity.ok(service.validate(couponCode.trim().toUpperCase()));
		} catch (RuntimeException ex) {
			return ResponseEntity.badRequest().body(Map.of("message", ex.getMessage()));
		}
	}

	@PostMapping("/{id}/redeem")
	public ResponseEntity<?> redeem(@PathVariable Integer id) {
		try {
			OfferCoupon updated = service.redeem(id);
			return ResponseEntity.ok(Map.of("success", true, "message", "Redeemed successfully", "redeemed_count",
					updated.getRedeemed_count()));
		} catch (RuntimeException ex) {
			return ResponseEntity.badRequest().body(Map.of("success", false, "message", ex.getMessage()));
		}
	}

	@GetMapping("/{id}/stackable")
	public ResponseEntity<Map<String, Boolean>> checkStackable(@PathVariable Integer id) {
		return ResponseEntity.ok(Map.of("stackable", service.isStackable(id)));
	}

	@GetMapping("/{id}/audit")
	public ResponseEntity<List<CouponAuditLog>> getAuditLog(@PathVariable Integer id) {
		return ResponseEntity.ok(service.getAuditLog(id));
	}
}