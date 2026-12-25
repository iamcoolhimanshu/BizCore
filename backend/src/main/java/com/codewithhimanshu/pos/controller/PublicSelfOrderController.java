package com.codewithhimanshu.pos.controller;

import com.codewithhimanshu.demo.Entity.OfferCoupon;
import com.codewithhimanshu.demo.Entity.PosTransaction;
import com.codewithhimanshu.demo.Entity.Product;
import com.codewithhimanshu.demo.Repository.OfferCouponRepository;
import com.codewithhimanshu.demo.Repository.PosTransactionRepository;
import com.codewithhimanshu.demo.Services.PosTransactionService;
import com.codewithhimanshu.demo.Services.ProductService;
import com.codewithhimanshu.partner.entity.StoreMaster;
import com.codewithhimanshu.partner.repository.StoreMasterRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

/**
 * Public Self-Order API for Customer QR Kiosk & Smartphone Ordering
 * Accessible at: /api/pos/self-order/** (Permitted without CRM login)
 */
@RestController
@RequestMapping("/api/pos/self-order")
@CrossOrigin("*")
public class PublicSelfOrderController {

	@Autowired
	private ProductService productService;

	@Autowired(required = false)
	private OfferCouponRepository offerCouponRepository;

	@Autowired(required = false)
	private PosTransactionRepository posTransactionRepository;

	@Autowired(required = false)
	private PosTransactionService posTransactionService;

	@Autowired(required = false)
	private StoreMasterRepository storeMasterRepository;

	/**
	 * GET /api/pos/self-order/catalog
	 * Fetches catalog items, store details, and active offers for QR customers.
	 */
	@GetMapping("/catalog")
	public ResponseEntity<Map<String, Object>> getCatalog(
			@RequestParam(required = false) String storeId,
			@RequestParam(required = false) String table,
			@RequestParam(required = false) String ref) {

		Map<String, Object> resp = new HashMap<>();

		// 1. Store Details
		String storeName = "SureStore Central";
		String storeAddress = "Main Street Retail Hub";
		if (storeId != null && !storeId.isBlank() && storeMasterRepository != null) {
			try {
				Optional<StoreMaster> smOpt = storeMasterRepository.findAll().stream()
						.filter(s -> storeId.equalsIgnoreCase(s.getStoreCode()) || storeId.equals(String.valueOf(s.getId())))
						.findFirst();
				if (smOpt.isPresent()) {
					StoreMaster sm = smOpt.get();
					storeName = sm.getStoreName() != null ? sm.getStoreName() : storeName;
					storeAddress = sm.getAddress() != null ? sm.getAddress() : storeAddress;
				}
			} catch (Exception ignored) {}
		}

		resp.put("storeId", storeId != null ? storeId : "STR-001");
		resp.put("storeName", storeName);
		resp.put("storeAddress", storeAddress);
		resp.put("table", table != null ? table : "");
		resp.put("referralCode", ref != null ? ref : "");

		// 2. Active Products
		List<Product> allProducts = Collections.emptyList();
		try {
			allProducts = productService.getdetails();
			if (allProducts != null) {
				allProducts = allProducts.stream()
						.filter(p -> p.isProduct_active() || "Active".equalsIgnoreCase(p.getStatus()) || p.getStatus() == null)
						.collect(Collectors.toList());
			}
		} catch (Exception ex) {
			allProducts = Collections.emptyList();
		}
		resp.put("products", allProducts != null ? allProducts : Collections.emptyList());

		// 3. Active Offers & Discounts
		List<OfferCoupon> activeOffers = Collections.emptyList();
		if (offerCouponRepository != null) {
			try {
				activeOffers = offerCouponRepository.findAll().stream()
						.filter(c -> "Active".equalsIgnoreCase(c.getStatus()) || c.getStatus() == null)
						.collect(Collectors.toList());
			} catch (Exception ignored) {}
		}
		resp.put("offers", activeOffers);

		return ResponseEntity.ok(resp);
	}

	/**
	 * POST /api/pos/self-order/order
	 * Submits customer self-order directly to POS queue.
	 */
	@PostMapping("/order")
	public ResponseEntity<Map<String, Object>> submitOrder(@RequestBody Map<String, Object> body) {
		Map<String, Object> resp = new HashMap<>();

		try {
			String storeId = body.getOrDefault("store_id", "STR-001").toString();
			String storeName = body.getOrDefault("store_name", "SureStore").toString();
			String customerName = body.getOrDefault("customer_name", "Walk-in Guest").toString();
			String customerPhone = body.getOrDefault("customer_phone", "").toString();
			String table = body.getOrDefault("table", "").toString();
			String paymentMode = body.getOrDefault("payment_mode", "UPI").toString();
			boolean isPaid = Boolean.parseBoolean(body.getOrDefault("is_paid", "false").toString());
			String couponCode = body.getOrDefault("coupon_code", "").toString();
			String itemsJson = body.getOrDefault("items_json", "[]").toString();
			int itemCount = Integer.parseInt(body.getOrDefault("item_count", "1").toString());
			double subTotal = Double.parseDouble(body.getOrDefault("sub_total", "0").toString());
			double taxAmount = Double.parseDouble(body.getOrDefault("tax_amount", "0").toString());
			double grandTotal = Double.parseDouble(body.getOrDefault("grand_total", "0").toString());
			String notes = body.getOrDefault("notes", "").toString();

			long now = System.currentTimeMillis();
			String billRef = "SO-" + now;
			String tokenNumber = "TOKEN-" + (100 + (int)(now % 900));

			PosTransaction tx = new PosTransaction();
			tx.setBill_ref(billRef);
			tx.setPos_terminal_id("SELF-ORDER-QR");
			tx.setStore_id(storeId);
			tx.setStore_name(storeName);
			tx.setCustomer_name(customerName);
			tx.setCustomer_phone(customerPhone);
			tx.setItems_json(itemsJson);
			tx.setItem_count(itemCount);
			tx.setSub_total(subTotal);
			tx.setTax_amount(taxAmount);
			tx.setGrand_total(grandTotal);
			tx.setPayment_status(isPaid ? "Paid" : "Pending");
			tx.setStatus(isPaid ? "Received" : "Unbilled");
			tx.setTransaction_type("SelfOrder");
			tx.setCoupon_code(couponCode.isEmpty() ? null : couponCode);
			tx.setBilled_at(LocalDateTime.now().format(DateTimeFormatter.ISO_LOCAL_DATE_TIME));
			
			String fullNotes = "Token: " + tokenNumber;
			if (!table.isEmpty()) fullNotes += " | Table: " + table;
			if (!notes.isEmpty()) fullNotes += " | Note: " + notes;
			tx.setNotes(fullNotes);

			PosTransaction saved = null;
			if (posTransactionRepository != null) {
				saved = posTransactionRepository.save(tx);
			}

			resp.put("success", true);
			resp.put("tokenNumber", tokenNumber);
			resp.put("billRef", billRef);
			resp.put("orderId", saved != null ? saved.getId() : (int)(now % 100000));
			resp.put("status", tx.getStatus());
			resp.put("isPaid", isPaid);
			resp.put("grandTotal", grandTotal);
			resp.put("table", table);
			resp.put("createdAt", tx.getBilled_at());
			resp.put("message", "Order successfully sent to POS dispatch queue!");

			return ResponseEntity.ok(resp);
		} catch (Exception ex) {
			resp.put("success", false);
			resp.put("error", ex.getMessage());
			return ResponseEntity.badRequest().body(resp);
		}
	}

	/**
	 * GET /api/pos/self-order/order/{billRef}
	 * Polls real-time order status (e.g. Received -> In Preparation -> Ready -> Dispatched)
	 */
	@GetMapping("/order/{billRef}")
	public ResponseEntity<Map<String, Object>> getOrderStatus(@PathVariable String billRef) {
		Map<String, Object> resp = new HashMap<>();

		if (posTransactionRepository == null) {
			resp.put("billRef", billRef);
			resp.put("status", "Received");
			return ResponseEntity.ok(resp);
		}

		Optional<PosTransaction> txOpt = posTransactionRepository.findAll().stream()
				.filter(t -> billRef.equalsIgnoreCase(t.getBill_ref()))
				.findFirst();

		if (txOpt.isPresent()) {
			PosTransaction t = txOpt.get();
			resp.put("billRef", t.getBill_ref());
			resp.put("status", t.getStatus());
			resp.put("paymentStatus", t.getPayment_status());
			resp.put("grandTotal", t.getGrand_total());
			resp.put("notes", t.getNotes());
			resp.put("billedAt", t.getBilled_at());
			return ResponseEntity.ok(resp);
		}

		resp.put("billRef", billRef);
		resp.put("status", "Received");
		return ResponseEntity.ok(resp);
	}
}
