package com.codewithhimanshu.PriceList.service;

import com.codewithhimanshu.PriceList.entity.*;
import com.codewithhimanshu.PriceList.repository.*;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class PriceList_Service {

	@Autowired
	private PriceList_Repository priceListRepo;
	@Autowired
	private PriceListItem_Repository itemRepo;
	@Autowired
	private DiscountGroup_Repository discountRepo;
	@Autowired
	private SchemeGroup_Repository schemeRepo;
	@Autowired
	private AppUserServiceImpl appUserService;

	public List<PriceList_t> getAllPriceLists() {
		Long accountId = appUserService.getLoggedInUserAccountId();
		// Super Admin (null) → sees ALL records across every account
		// Admin (1) / User (2,3,4..) → sees only their own account's records
		if (accountId == null)
			return priceListRepo.findAll();
		return priceListRepo.findByAccountId(accountId);
	}

	public PriceList_t getPriceListById(Long id) {
		return priceListRepo.findById(id).orElse(null);
	}

	public PriceList_t savePriceList(PriceList_t data) {
		Long accountId = appUserService.getLoggedInUserAccountId();

		// Super Admin (null) → do NOT stamp accountId; record is global
		// Admin (1) / User (2,3,4..) → stamp their accountId on the record
		if (accountId != null)
			data.setAccountId(accountId);

		// Unset any existing default — scoped correctly per role
		if (Boolean.TRUE.equals(data.getIsDefault())) {
			if (accountId == null) {
				// Super Admin: unset default only within the target account of this record.
				// Never pass null to the query — that would crash with a bad SQL WHERE clause.
				if (data.getAccountId() != null) {
					priceListRepo.findByAccountIdAndIsDefaultTrue(data.getAccountId()).ifPresent(existing -> {
						existing.setIsDefault(false);
						priceListRepo.save(existing);
					});
				}
				// If data.getAccountId() is also null (global record), skip — no scoped default
				// to unset
			} else {
				// Admin (1) or User (2,3,4..) → unset default only within their own account
				priceListRepo.findByAccountIdAndIsDefaultTrue(accountId).ifPresent(existing -> {
					existing.setIsDefault(false);
					priceListRepo.save(existing);
				});
			}
		}

		return priceListRepo.save(data);
	}

	public PriceList_t updatePriceList(Long id, PriceList_t data) {
		PriceList_t old = priceListRepo.findById(id).orElse(null);
		if (old == null)
			return null;
		if (data.getName() != null)
			old.setName(data.getName());
		if (data.getDescription() != null)
			old.setDescription(data.getDescription());
		if (data.getCurrency() != null)
			old.setCurrency(data.getCurrency());
		if (data.getIsActive() != null)
			old.setIsActive(data.getIsActive());
		if (data.getIsDefault() != null)
			old.setIsDefault(data.getIsDefault());
		if (data.getValidFrom() != null)
			old.setValidFrom(data.getValidFrom());
		if (data.getValidTo() != null)
			old.setValidTo(data.getValidTo());
		if (data.getUpdatedBy() != null)
			old.setUpdatedBy(data.getUpdatedBy());
		return priceListRepo.save(old);
	}

	public void deletePriceList(Long id) {
		priceListRepo.deleteById(id);
	}

	// ─── Price List Items ─────────────────────────────────────────────────────

	public List<PriceListItem_t> getItemsByPriceList(Long priceListId) {
		return itemRepo.findByPriceListId(priceListId);
	}

	public PriceListItem_t saveItem(PriceListItem_t item) {
		Long accountId = appUserService.getLoggedInUserAccountId();
		if (accountId != null)
			item.setAccountId(accountId);
		// Auto-calculate final price
		item.setFinalPrice(calculateFinalPrice(item));
		return itemRepo.save(item);
	}

	public PriceListItem_t updateItem(Long id, PriceListItem_t data) {
		PriceListItem_t old = itemRepo.findById(id).orElse(null);
		if (old == null)
			return null;
		if (data.getProductId() != null)
			old.setProductId(data.getProductId());
		if (data.getProductName() != null)
			old.setProductName(data.getProductName());
		if (data.getProductCode() != null)
			old.setProductCode(data.getProductCode());
		if (data.getSkuCode() != null)
			old.setSkuCode(data.getSkuCode());
		if (data.getSkuId() != null)
			old.setSkuId(data.getSkuId());
		if (data.getUom() != null)
			old.setUom(data.getUom());
		if (data.getDescription() != null)
			old.setDescription(data.getDescription());
		if (data.getBasePrice() != null)
			old.setBasePrice(data.getBasePrice());
		if (data.getCostPrice() != null)
			old.setCostPrice(data.getCostPrice());
		if (data.getDiscountType() != null)
			old.setDiscountType(data.getDiscountType());
		if (data.getDiscountValue() != null)
			old.setDiscountValue(data.getDiscountValue());
		if (data.getMinQuantity() != null)
			old.setMinQuantity(data.getMinQuantity());
		if (data.getMaxQuantity() != null)
			old.setMaxQuantity(data.getMaxQuantity());
		old.setFinalPrice(calculateFinalPrice(old));
		return itemRepo.save(old);
	}

	public void deleteItem(Long id) {
		itemRepo.deleteById(id);
	}

	private java.math.BigDecimal calculateFinalPrice(PriceListItem_t item) {
		if (item.getBasePrice() == null)
			return java.math.BigDecimal.ZERO;
		java.math.BigDecimal base = item.getBasePrice();
		java.math.BigDecimal disc = item.getDiscountValue() != null ? item.getDiscountValue()
				: java.math.BigDecimal.ZERO;
		if ("PERCENTAGE".equalsIgnoreCase(item.getDiscountType())) {
			java.math.BigDecimal pct = disc.divide(java.math.BigDecimal.valueOf(100));
			return base.subtract(base.multiply(pct)).setScale(2, java.math.RoundingMode.HALF_UP);
		} else {
			return base.subtract(disc).setScale(2, java.math.RoundingMode.HALF_UP);
		}
	}

	// ─── Discount Groups ──────────────────────────────────────────────────────

	public List<DiscountGroup_t> getAllDiscountGroups() {
		Long accountId = appUserService.getLoggedInUserAccountId();
		// Super Admin (null) → sees ALL discount groups
		// Admin (1) / User (2,3,4..) → sees only their account's groups
		if (accountId == null)
			return discountRepo.findAll();
		return discountRepo.findByAccountId(accountId);
	}

	public DiscountGroup_t saveDiscountGroup(DiscountGroup_t data) {
		Long accountId = appUserService.getLoggedInUserAccountId();
		// Super Admin (null) → global record, no account stamp
		// Admin (1) / User (2,3,4..) → stamp their accountId
		if (accountId != null)
			data.setAccountId(accountId);
		return discountRepo.save(data);
	}

	public DiscountGroup_t updateDiscountGroup(Long id, DiscountGroup_t data) {
		DiscountGroup_t old = discountRepo.findById(id).orElse(null);
		if (old == null)
			return null;
		if (data.getName() != null)
			old.setName(data.getName());
		if (data.getDescription() != null)
			old.setDescription(data.getDescription());
		if (data.getDiscountType() != null)
			old.setDiscountType(data.getDiscountType());
		if (data.getDiscountValue() != null)
			old.setDiscountValue(data.getDiscountValue());
		if (data.getValidFrom() != null)
			old.setValidFrom(data.getValidFrom());
		if (data.getValidTo() != null)
			old.setValidTo(data.getValidTo());
		if (data.getIsActive() != null)
			old.setIsActive(data.getIsActive());
		return discountRepo.save(old);
	}

	public void deleteDiscountGroup(Long id) {
		discountRepo.deleteById(id);
	}

	// ─── Scheme Groups ────────────────────────────────────────────────────────

	public List<SchemeGroup_t> getAllSchemeGroups() {
		Long accountId = appUserService.getLoggedInUserAccountId();
		// Super Admin (null) → sees ALL scheme groups
		// Admin (1) / User (2,3,4..) → sees only their account's groups
		if (accountId == null)
			return schemeRepo.findAll();
		return schemeRepo.findByAccountId(accountId);
	}

	public SchemeGroup_t saveSchemeGroup(SchemeGroup_t data) {
		Long accountId = appUserService.getLoggedInUserAccountId();
		// Super Admin (null) → global record, no account stamp
		// Admin (1) / User (2,3,4..) → stamp their accountId
		if (accountId != null)
			data.setAccountId(accountId);
		return schemeRepo.save(data);
	}

	public SchemeGroup_t updateSchemeGroup(Long id, SchemeGroup_t data) {
		SchemeGroup_t old = schemeRepo.findById(id).orElse(null);
		if (old == null)
			return null;
		if (data.getName() != null)
			old.setName(data.getName());
		if (data.getDescription() != null)
			old.setDescription(data.getDescription());
		if (data.getSchemeType() != null)
			old.setSchemeType(data.getSchemeType());
		if (data.getValidFrom() != null)
			old.setValidFrom(data.getValidFrom());
		if (data.getValidTo() != null)
			old.setValidTo(data.getValidTo());
		if (data.getIsActive() != null)
			old.setIsActive(data.getIsActive());
		return schemeRepo.save(old);
	}

	public void deleteSchemeGroup(Long id) {
		schemeRepo.deleteById(id);
	}
}