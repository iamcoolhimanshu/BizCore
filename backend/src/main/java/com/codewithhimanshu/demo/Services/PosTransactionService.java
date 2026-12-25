package com.codewithhimanshu.demo.Services;

import com.codewithhimanshu.demo.Repository.PosTransactionRepository;
import com.codewithhimanshu.demo.Repository.CartRepository;
import com.codewithhimanshu.demo.Entity.PosTransaction;
import com.codewithhimanshu.demo.Entity.Cart;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.List;
import java.util.Map;
import java.util.HashMap;
import java.util.stream.Collectors;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
public class PosTransactionService {

	@Autowired
	private PosTransactionRepository repository;

	@Autowired
	private AppUserServiceImpl appUserService;

	@Autowired(required = false)
	private PosInventoryTransactionService inventoryService;

	// ── NEW: inject CartRepository to auto-create cart entries ────────────────
	@Autowired
	private CartRepository cartRepository;
	// ─────────────────────────────────────────────────────────────────────────

	public PosTransaction save(PosTransaction data) {
		Long accountId = appUserService.getLoggedInUserAccountId();
		if (accountId != null)
			data.setAccountId(accountId);
		if (data.getStatus() == null || data.getStatus().isBlank())
			data.setStatus("Completed");
		if (data.getPayment_status() == null || data.getPayment_status().isBlank())
			data.setPayment_status("Paid");

		PosTransaction saved = repository.save(data);

		// Auto-deduct inventory after successful sale
		if ("Completed".equals(saved.getStatus()) && "Sale".equals(saved.getTransaction_type())
				&& inventoryService != null && saved.getItems_json() != null) {
			try {
				inventoryService.deductStockForSale(saved.getItems_json(), saved.getBill_ref(), saved.getId(),
						saved.getCashier_name(), saved.getPos_terminal_id());
			} catch (Exception ignored) {
				// inventory deduction failure must not fail the sale
			}
		}

		// ── NEW: Auto-create a Cart record so Cart Management reflects POS sales ──
		// Fires for every completed Sale transaction (walk-in or identified customer).
		if ("Completed".equals(saved.getStatus()) && "Sale".equals(saved.getTransaction_type())) {
			try {
				Cart cart = new Cart();
				cart.setAccountId(accountId);
				cart.setCart_ref(saved.getBill_ref()); // reuse bill ref as cart ref
				cart.setCustomer_name(saved.getCustomer_name() != null ? saved.getCustomer_name() : "Walk-in Customer");
				cart.setContact_id(saved.getCustomer_id()); // may be null for walk-ins
				cart.setChannel("POS");
				cart.setItem_count(saved.getItem_count());
				cart.setCart_value(saved.getGrand_total());
				cart.setStatus("Converted"); // POS sale = already converted
				cart.setRecovery_sent("N/A");
				cart.setItems_json(saved.getItems_json());
				cart.setCoupon_applied(saved.getCoupon_code());
				cartRepository.save(cart);
			} catch (Exception ignored) {
				// cart creation failure must not fail the POS transaction
			}
		}
		// ─────────────────────────────────────────────────────────────────────────

		return saved;
	}

	public List<PosTransaction> getAll() {
		Long accountId = appUserService.getLoggedInUserAccountId();
		return accountId == null ? repository.findAll() : repository.findByAccountId(accountId);
	}

	public List<PosTransaction> getByStatus(String status) {
		Long accountId = appUserService.getLoggedInUserAccountId();
		return accountId == null ? repository.findAll() : repository.findByAccountIdAndStatus(accountId, status);
	}

	public List<PosTransaction> getByStore(String storeId) {
		Long accountId = appUserService.getLoggedInUserAccountId();
		return accountId == null ? repository.findAll() : repository.findByAccountIdAndStoreId(accountId, storeId);
	}

	public List<PosTransaction> search(String q) {
		Long accountId = appUserService.getLoggedInUserAccountId();
		return accountId == null ? repository.findAll() : repository.searchByAccountId(accountId, q);
	}

	public Double getTotalRevenue() {
		Long accountId = appUserService.getLoggedInUserAccountId();
		return accountId == null ? 0.0 : repository.sumRevenueByAccountId(accountId);
	}

	/**
	 * KPI summary: today's bills, revenue, avg bill, total bills all-time
	 */
	public Map<String, Object> getTodayKpi() {
		Long accountId = appUserService.getLoggedInUserAccountId();
		Map<String, Object> kpi = new HashMap<>();
		if (accountId == null) {
			kpi.put("today_count", 0);
			kpi.put("today_revenue", 0.0);
			kpi.put("today_avg", 0.0);
			kpi.put("all_count", 0);
			kpi.put("all_revenue", 0.0);
			return kpi;
		}

		String todayStr = LocalDate.now(ZoneId.systemDefault()).toString();

		List<PosTransaction> all = repository.findByAccountId(accountId);
		List<PosTransaction> completed = all.stream().filter(t -> "Completed".equals(t.getStatus()))
				.collect(Collectors.toList());

		List<PosTransaction> todayCompleted = completed.stream()
				.filter(t -> t.getBilled_at() != null && t.getBilled_at().startsWith(todayStr))
				.collect(Collectors.toList());

		double todayRev = todayCompleted.stream()
				.mapToDouble(t -> t.getGrand_total() != null ? t.getGrand_total() : 0.0).sum();

		double allRev = completed.stream().mapToDouble(t -> t.getGrand_total() != null ? t.getGrand_total() : 0.0)
				.sum();

		kpi.put("today_count", todayCompleted.size());
		kpi.put("today_revenue", Math.round(todayRev * 100.0) / 100.0);
		kpi.put("today_avg",
				todayCompleted.isEmpty() ? 0.0 : Math.round(todayRev / todayCompleted.size() * 100.0) / 100.0);
		kpi.put("all_count", completed.size());
		kpi.put("all_revenue", Math.round(allRev * 100.0) / 100.0);
		return kpi;
	}

	public PosTransaction update(PosTransaction data, Integer id) {
		PosTransaction existing = repository.findById(id)
				.orElseThrow(() -> new RuntimeException("POS Transaction not found: " + id));
		// Update allowed fields only — preserve accountId and identification fields
		if (data.getStatus() != null && !data.getStatus().isBlank())
			existing.setStatus(data.getStatus());
		if (data.getPayment_status() != null && !data.getPayment_status().isBlank())
			existing.setPayment_status(data.getPayment_status());
		if (data.getNotes() != null)
			existing.setNotes(data.getNotes());
		if (data.getCashier_name() != null)
			existing.setCashier_name(data.getCashier_name());
		if (data.getCustomer_name() != null)
			existing.setCustomer_name(data.getCustomer_name());
		if (data.getCustomer_phone() != null)
			existing.setCustomer_phone(data.getCustomer_phone());
		if (data.getGrand_total() != null)
			existing.setGrand_total(data.getGrand_total());
		if (data.getBill_discount() != null)
			existing.setBill_discount(data.getBill_discount());
		if (data.getTax_amount() != null)
			existing.setTax_amount(data.getTax_amount());
		if (data.getItems_json() != null)
			existing.setItems_json(data.getItems_json());
		if (data.getPayment_split_json() != null)
			existing.setPayment_split_json(data.getPayment_split_json());
		if (data.getVoid_reason() != null)
			existing.setVoid_reason(data.getVoid_reason());
		return repository.save(existing);
	}

	public void deleteById(Integer id) {
		repository.deleteById(id);
	}
}