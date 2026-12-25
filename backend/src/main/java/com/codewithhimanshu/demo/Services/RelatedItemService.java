package com.codewithhimanshu.demo.Services;

import com.codewithhimanshu.demo.Repository.RelatedItemRepository;
import com.codewithhimanshu.demo.Repository.SkuMasterRepository;
import com.codewithhimanshu.demo.Entity.RelatedItem;
import com.codewithhimanshu.demo.Entity.SkuMaster;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class RelatedItemService {

	@Autowired
	private RelatedItemRepository Repository;

	@Autowired
	private SkuMasterRepository skuRepository;

	@Autowired
	private AppUserServiceImpl appUserService;

	// Auto-fill Primary/Related Item Name by looking up SKU Master via item code
	private void autoFillNames(RelatedItem data, Long accountId) {
		if (data.getPrimaryItemCode() != null && !data.getPrimaryItemCode().isEmpty()) {
			Optional<SkuMaster> primary = accountId != null
					? skuRepository.findByItemCodeAndAccountId(data.getPrimaryItemCode(), accountId)
					: Optional.empty();
			primary.ifPresent(s -> data.setPrimaryItemName(s.getItemName() != null ? s.getItemName() : s.getSkuName()));
		}
		if (data.getRelatedItemCode() != null && !data.getRelatedItemCode().isEmpty()) {
			Optional<SkuMaster> related = accountId != null
					? skuRepository.findByItemCodeAndAccountId(data.getRelatedItemCode(), accountId)
					: Optional.empty();
			related.ifPresent(s -> data.setRelatedItemName(s.getItemName() != null ? s.getItemName() : s.getSkuName()));
		}
	}

	public RelatedItem Savedata(RelatedItem data) {
		Long accountId = appUserService.getLoggedInUserAccountId();
		if (accountId != null)
			data.setAccountId(accountId);
		autoFillNames(data, accountId);
		if (data.getStatus() == null || data.getStatus().isEmpty())
			data.setStatus("Active");
		return Repository.save(data);
	}

	public List<RelatedItem> getdetails() {
		Long accountId = appUserService.getLoggedInUserAccountId();
		if (accountId == null)
			return Repository.findAll();
		return Repository.findByAccountId(accountId);
	}

	public List<RelatedItem> getByPrimaryItemCode(String itemCode) {
		Long accountId = appUserService.getLoggedInUserAccountId();
		if (accountId == null)
			return Repository.findAll();
		return Repository.findByAccountIdAndPrimaryItemCode(accountId, itemCode);
	}

	public List<RelatedItem> getByRelationshipType(String type) {
		Long accountId = appUserService.getLoggedInUserAccountId();
		if (accountId == null)
			return Repository.findAll();
		return Repository.findByAccountIdAndRelationshipType(accountId, type);
	}

	public List<RelatedItem> getByStatus(String status) {
		Long accountId = appUserService.getLoggedInUserAccountId();
		if (accountId == null)
			return Repository.findAll();
		return Repository.findByAccountIdAndStatus(accountId, status);
	}

	public RelatedItem getdetailsbyId(Integer id) {
		return Repository.findById(id).orElse(null);
	}

	public void delete_by_id(Integer id) {
		Repository.deleteById(id);
	}

	public RelatedItem update(RelatedItem data, Integer id) {
		RelatedItem old = Repository.findById(id).orElse(null);
		if (old == null)
			return data;

		Long accountId = appUserService.getLoggedInUserAccountId();

		if (data.getPrimaryItemCode() != null)
			old.setPrimaryItemCode(data.getPrimaryItemCode());
		if (data.getRelatedItemCode() != null)
			old.setRelatedItemCode(data.getRelatedItemCode());
		if (data.getRelationshipType() != null)
			old.setRelationshipType(data.getRelationshipType());
		if (data.getRelationDirection() != null)
			old.setRelationDirection(data.getRelationDirection());
		if (data.getPriority() != null)
			old.setPriority(data.getPriority());
		if (data.getSequenceNumber() != null)
			old.setSequenceNumber(data.getSequenceNumber());
		if (data.getEffectiveFromDate() != null)
			old.setEffectiveFromDate(data.getEffectiveFromDate());
		if (data.getEffectiveToDate() != null)
			old.setEffectiveToDate(data.getEffectiveToDate());
		if (data.getStatus() != null)
			old.setStatus(data.getStatus());
		if (data.getMinimumQuantity() != null)
			old.setMinimumQuantity(data.getMinimumQuantity());
		if (data.getMaximumQuantity() != null)
			old.setMaximumQuantity(data.getMaximumQuantity());
		if (data.getRecommendedQuantity() != null)
			old.setRecommendedQuantity(data.getRecommendedQuantity());
		if (data.getQuantityRatio() != null)
			old.setQuantityRatio(data.getQuantityRatio());
		if (data.getCustomerType() != null)
			old.setCustomerType(data.getCustomerType());
		if (data.getCustomerSegment() != null)
			old.setCustomerSegment(data.getCustomerSegment());
		if (data.getSalesChannel() != null)
			old.setSalesChannel(data.getSalesChannel());
		if (data.getRegion() != null)
			old.setRegion(data.getRegion());
		if (data.getPriceList() != null)
			old.setPriceList(data.getPriceList());
		if (data.getDiscountGroup() != null)
			old.setDiscountGroup(data.getDiscountGroup());
		if (data.getPromotionApplicable() != null)
			old.setPromotionApplicable(data.getPromotionApplicable());
		if (data.getAutoAddToOrder() != null)
			old.setAutoAddToOrder(data.getAutoAddToOrder());
		if (data.getAllowReplacement() != null)
			old.setAllowReplacement(data.getAllowReplacement());
		if (data.getStockValidationRequired() != null)
			old.setStockValidationRequired(data.getStockValidationRequired());
		if (data.getWarehouseScope() != null)
			old.setWarehouseScope(data.getWarehouseScope());
		if (data.getRecommendationRule() != null)
			old.setRecommendationRule(data.getRecommendationRule());
		if (data.getRecommendationScore() != null)
			old.setRecommendationScore(data.getRecommendationScore());
		if (data.getReasonMessage() != null)
			old.setReasonMessage(data.getReasonMessage());

		autoFillNames(old, accountId);

		return Repository.save(old);
	}
}