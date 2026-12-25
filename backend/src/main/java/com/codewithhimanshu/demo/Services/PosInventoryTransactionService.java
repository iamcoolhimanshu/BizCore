package com.codewithhimanshu.demo.Services;

import com.codewithhimanshu.demo.Repository.PosInventoryTransactionRepository;
import com.codewithhimanshu.demo.Repository.ProductInventoryRepository;
import com.codewithhimanshu.demo.Repository.ProductVariantRepository;
import com.codewithhimanshu.demo.Entity.PosInventoryTransaction;
import com.codewithhimanshu.demo.Entity.ProductInventory;
import com.codewithhimanshu.demo.Entity.ProductVariant;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
public class PosInventoryTransactionService {

	@Autowired
	private PosInventoryTransactionRepository repository;

	@Autowired(required = false)
	private ProductInventoryRepository productInventoryRepository;

	@Autowired(required = false)
	private ProductVariantRepository productVariantRepository;

	@Autowired
	private AppUserServiceImpl appUserService;

	private final ObjectMapper mapper = new ObjectMapper();

	// Default warehouse id = 1 (main store). Change if your store uses a different
	// warehouse id.
	private static final Integer DEFAULT_WAREHOUSE_ID = 1;

	/** Called after a successful POS sale to deduct stock. */
	public List<PosInventoryTransaction> deductStockForSale(String itemsJson, String billRef, Integer billId,
			String cashierName, String terminalId) {
		return processStockChange(itemsJson, billRef, billId, cashierName, terminalId, "SALE_DEDUCT", "POS_SALE", true);
	}

	/** Called after a return to restock items. */
	public List<PosInventoryTransaction> restockForReturn(String returnedItemsJson, String returnRef, Integer returnId,
			String cashierName, String terminalId) {
		return processStockChange(returnedItemsJson, returnRef, returnId, cashierName, terminalId, "RETURN_RESTOCK",
				"POS_RETURN", false);
	}

	private List<PosInventoryTransaction> processStockChange(String itemsJson, String ref, Integer refId,
			String cashierName, String terminalId, String txnType, String refType, boolean deduct) {
		List<PosInventoryTransaction> result = new ArrayList<>();
		Long accountId = appUserService.getLoggedInUserAccountId();
		if (itemsJson == null || itemsJson.isBlank())
			return result;

		try {
			List<Map<String, Object>> items = mapper.readValue(itemsJson,
					new TypeReference<List<Map<String, Object>>>() {
					});

			for (Map<String, Object> item : items) {
				int qty = item.get("qty") != null ? Integer.parseInt(item.get("qty").toString()) : 1;

				Integer variantId = resolveVariantId(item, accountId);
				if (variantId == null)
					continue;

				Optional<ProductInventory> invOpt = (productInventoryRepository != null)
						? productInventoryRepository.findByVariantIdAndWarehouseId(variantId, DEFAULT_WAREHOUSE_ID)
						: Optional.empty();

				int qtyBefore = invOpt.map(i -> i.getQuantityAvailable() != null ? i.getQuantityAvailable() : 0)
						.orElse(0);
				int qtyAfter = deduct ? Math.max(0, qtyBefore - qty) : qtyBefore + qty;
				int qtyChange = qtyAfter - qtyBefore;

				if (productInventoryRepository != null) {
					ProductInventory inv = invOpt.orElseGet(() -> {
						ProductInventory n = new ProductInventory();
						if (accountId != null)
							n.setAccountId(accountId);
						n.setVariantId(variantId);
						n.setWarehouseId(DEFAULT_WAREHOUSE_ID);
						n.setReorderLevel(5);
						n.setQuantityAvailable(0);
						return n;
					});
					inv.setQuantityAvailable(qtyAfter);
					productInventoryRepository.save(inv);
				}

				PosInventoryTransaction txn = new PosInventoryTransaction();
				if (accountId != null)
					txn.setAccountId(accountId);
				txn.setProduct_id(toInt(item.get("product_id")));
				txn.setProduct_name(str(item.get("name")));
				txn.setProduct_code(str(item.get("sku")));
				txn.setBarcode(str(item.get("barcode")));
				txn.setTransaction_type(txnType);
				txn.setQty_before(qtyBefore);
				txn.setQty_change(qtyChange);
				txn.setQty_after(qtyAfter);
				txn.setReference_type(refType);
				txn.setReference_ref(ref);
				txn.setReference_id(refId);
				txn.setCashier_name(cashierName);
				txn.setPos_terminal_id(terminalId);
				result.add(repository.save(txn));
			}
		} catch (Exception ignored) {
		}
		return result;
	}

	private Integer resolveVariantId(Map<String, Object> item, Long accountId) {
		// 1. Explicit variant_id in cart item (most reliable)
		Integer explicit = toInt(item.get("variant_id"));
		if (explicit != null)
			return explicit;

		if (productVariantRepository == null)
			return null;

		// 2. Lookup by barcode
		String barcode = str(item.get("barcode"));
		if (barcode != null && !barcode.isBlank()) {
			Optional<ProductVariant> v = productVariantRepository.findByBarcode(barcode);
			if (v.isPresent())
				return v.get().getId();
		}

		// 3. Lookup by SKU
		String sku = str(item.get("sku"));
		if (sku != null && !sku.isBlank()) {
			Optional<ProductVariant> v = productVariantRepository.findBySku(sku);
			if (v.isPresent())
				return v.get().getId();
		}

		// 4. First variant for product_id
		Integer productId = toInt(item.get("product_id"));
		if (productId != null && accountId != null) {
			List<ProductVariant> variants = productVariantRepository.findByAccountIdAndProductId(accountId, productId);
			if (!variants.isEmpty())
				return variants.get(0).getId();
		}
		return null;
	}

	public List<PosInventoryTransaction> getAll() {
		Long accountId = appUserService.getLoggedInUserAccountId();
		return accountId == null ? repository.findAll() : repository.findAllByAccountIdDesc(accountId);
	}

	public List<PosInventoryTransaction> getByProduct(Integer productId) {
		Long accountId = appUserService.getLoggedInUserAccountId();
		return accountId == null ? new ArrayList<>() : repository.findByAccountIdAndProductId(accountId, productId);
	}

	public List<PosInventoryTransaction> getByRef(String ref) {
		Long accountId = appUserService.getLoggedInUserAccountId();
		return accountId == null ? new ArrayList<>() : repository.findByAccountIdAndRef(accountId, ref);
	}

	private static Integer toInt(Object o) {
		if (o == null)
			return null;
		try {
			return Integer.parseInt(o.toString());
		} catch (NumberFormatException e) {
			return null;
		}
	}

	private static String str(Object o) {
		return o != null ? o.toString() : null;
	}
}