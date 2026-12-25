package com.codewithhimanshu.PriceList.service;

import com.codewithhimanshu.PriceList.entity.*;
import com.codewithhimanshu.PriceList.repository.*;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class PricingEngineMaster_Service {

    @Autowired
    private PricingConditionMaster_Repository conditionMasterRepo;
    @Autowired
    private PricingConditionHeader_Repository conditionHeaderRepo;
    @Autowired
    private PricingConditionDetail_Repository conditionDetailRepo;
    @Autowired
    private SchemeMaster_Repository schemeMasterRepo;
    @Autowired
    private SchemeRate_Repository schemeRateRepo;
    @Autowired
    private FreeGoods_Repository freeGoodsRepo;
    @Autowired
    private OrderDiscount_Repository orderDiscountRepo;
    @Autowired
    private PromotionCalendar_Repository promotionCalendarRepo;
    @Autowired
    private AppUserServiceImpl appUserService;

    private Long currentAccountId() {
        return appUserService.getLoggedInUserAccountId();
    }

    private <T> void stampAccount(T entity, java.util.function.Consumer<Long> setter) {
        Long accountId = currentAccountId();
        if (accountId != null)
            setter.accept(accountId);
    }

    // ─── Pricing Condition Master ───────────────────────────────────────────

    public List<PricingConditionMaster_t> getAllConditionMasters() {
        Long accountId = currentAccountId();
        if (accountId == null)
            return conditionMasterRepo.findAll();
        return conditionMasterRepo.findByAccountId(accountId);
    }

    public PricingConditionMaster_t saveConditionMaster(PricingConditionMaster_t data) {
        Long accountId = currentAccountId();
        if (accountId != null)
            data.setAccountId(accountId);
        return conditionMasterRepo.save(data);
    }

    public PricingConditionMaster_t updateConditionMaster(Long id, PricingConditionMaster_t data) {
        PricingConditionMaster_t old = conditionMasterRepo.findById(id).orElse(null);
        if (old == null)
            return null;
        if (data.getConditionType() != null)
            old.setConditionType(data.getConditionType());
        if (data.getDescription() != null)
            old.setDescription(data.getDescription());
        if (data.getConditionClass() != null)
            old.setConditionClass(data.getConditionClass());
        if (data.getCalculationType() != null)
            old.setCalculationType(data.getCalculationType());
        if (data.getIsMandatory() != null)
            old.setIsMandatory(data.getIsMandatory());
        if (data.getIsManual() != null)
            old.setIsManual(data.getIsManual());
        if (data.getAccessSequenceId() != null)
            old.setAccessSequenceId(data.getAccessSequenceId());
        if (data.getStepSequence() != null)
            old.setStepSequence(data.getStepSequence());
        if (data.getIsActive() != null)
            old.setIsActive(data.getIsActive());
        return conditionMasterRepo.save(old);
    }

    public void deleteConditionMaster(Long id) {
        conditionMasterRepo.deleteById(id);
    }

    // ─── Pricing Condition Header ───────────────────────────────────────────

    public List<PricingConditionHeader_t> getAllConditionHeaders() {
        Long accountId = currentAccountId();
        if (accountId == null)
            return conditionHeaderRepo.findAll();
        return conditionHeaderRepo.findByAccountId(accountId);
    }

    public PricingConditionHeader_t getConditionHeaderById(Long id) {
        return conditionHeaderRepo.findById(id).orElse(null);
    }

    public PricingConditionHeader_t saveConditionHeader(PricingConditionHeader_t data) {
        Long accountId = currentAccountId();
        if (accountId != null)
            data.setAccountId(accountId);
        return conditionHeaderRepo.save(data);
    }

    public PricingConditionHeader_t updateConditionHeader(Long id, PricingConditionHeader_t data) {
        PricingConditionHeader_t old = conditionHeaderRepo.findById(id).orElse(null);
        if (old == null)
            return null;
        if (data.getConditionType() != null)
            old.setConditionType(data.getConditionType());
        if (data.getConditionKey() != null)
            old.setConditionKey(data.getConditionKey());
        if (data.getCustomerId() != null)
            old.setCustomerId(data.getCustomerId());
        if (data.getDealerId() != null)
            old.setDealerId(data.getDealerId());
        if (data.getProductId() != null)
            old.setProductId(data.getProductId());
        if (data.getProductCategory() != null)
            old.setProductCategory(data.getProductCategory());
        if (data.getPriceListId() != null)
            old.setPriceListId(data.getPriceListId());
        if (data.getSalesOrgId() != null)
            old.setSalesOrgId(data.getSalesOrgId());
        if (data.getRegion() != null)
            old.setRegion(data.getRegion());
        if (data.getValidFrom() != null)
            old.setValidFrom(data.getValidFrom());
        if (data.getValidTo() != null)
            old.setValidTo(data.getValidTo());
        if (data.getPriority() != null)
            old.setPriority(data.getPriority());
        if (data.getIsActive() != null)
            old.setIsActive(data.getIsActive());
        return conditionHeaderRepo.save(old);
    }

    public void deleteConditionHeader(Long id) {
        conditionDetailRepo.deleteByConditionHeaderId(id);
        conditionHeaderRepo.deleteById(id);
    }

    // ─── Pricing Condition Detail ────────────────────────────────────────────

    public List<PricingConditionDetail_t> getDetailsByHeader(Long headerId) {
        return conditionDetailRepo.findByConditionHeaderIdOrderByScaleFromQtyAsc(headerId);
    }

    public PricingConditionDetail_t saveConditionDetail(PricingConditionDetail_t data) {
        Long accountId = currentAccountId();
        if (accountId != null)
            data.setAccountId(accountId);
        return conditionDetailRepo.save(data);
    }

    public PricingConditionDetail_t updateConditionDetail(Long id, PricingConditionDetail_t data) {
        PricingConditionDetail_t old = conditionDetailRepo.findById(id).orElse(null);
        if (old == null)
            return null;
        if (data.getScaleFromQty() != null)
            old.setScaleFromQty(data.getScaleFromQty());
        if (data.getScaleToQty() != null)
            old.setScaleToQty(data.getScaleToQty());
        if (data.getRate() != null)
            old.setRate(data.getRate());
        if (data.getCalculationType() != null)
            old.setCalculationType(data.getCalculationType());
        if (data.getCurrency() != null)
            old.setCurrency(data.getCurrency());
        if (data.getUom() != null)
            old.setUom(data.getUom());
        return conditionDetailRepo.save(old);
    }

    public void deleteConditionDetail(Long id) {
        conditionDetailRepo.deleteById(id);
    }

    // ─── Scheme Master ───────────────────────────────────────────────────────

    public List<SchemeMaster_t> getAllSchemes() {
        Long accountId = currentAccountId();
        if (accountId == null)
            return schemeMasterRepo.findAll();
        return schemeMasterRepo.findByAccountId(accountId);
    }

    public SchemeMaster_t getSchemeById(Long id) {
        return schemeMasterRepo.findById(id).orElse(null);
    }

    public SchemeMaster_t saveScheme(SchemeMaster_t data) {
        Long accountId = currentAccountId();
        if (accountId != null)
            data.setAccountId(accountId);
        return schemeMasterRepo.save(data);
    }

    public SchemeMaster_t updateScheme(Long id, SchemeMaster_t data) {
        SchemeMaster_t old = schemeMasterRepo.findById(id).orElse(null);
        if (old == null)
            return null;
        if (data.getSchemeCode() != null)
            old.setSchemeCode(data.getSchemeCode());
        if (data.getName() != null)
            old.setName(data.getName());
        if (data.getDescription() != null)
            old.setDescription(data.getDescription());
        if (data.getSchemeType() != null)
            old.setSchemeType(data.getSchemeType());
        if (data.getApplicableLevel() != null)
            old.setApplicableLevel(data.getApplicableLevel());
        if (data.getCustomerId() != null)
            old.setCustomerId(data.getCustomerId());
        if (data.getDealerId() != null)
            old.setDealerId(data.getDealerId());
        if (data.getProductId() != null)
            old.setProductId(data.getProductId());
        if (data.getProductCategory() != null)
            old.setProductCategory(data.getProductCategory());
        if (data.getIsCombinable() != null)
            old.setIsCombinable(data.getIsCombinable());
        if (data.getPriority() != null)
            old.setPriority(data.getPriority());
        if (data.getValidFrom() != null)
            old.setValidFrom(data.getValidFrom());
        if (data.getValidTo() != null)
            old.setValidTo(data.getValidTo());
        if (data.getIsActive() != null)
            old.setIsActive(data.getIsActive());
        return schemeMasterRepo.save(old);
    }

    public void deleteScheme(Long id) {
        schemeRateRepo.deleteBySchemeId(id);
        schemeMasterRepo.deleteById(id);
    }

    // ─── Scheme Rate ─────────────────────────────────────────────────────────

    public List<SchemeRate_t> getRatesByScheme(Long schemeId) {
        return schemeRateRepo.findBySchemeIdOrderBySlabFromAsc(schemeId);
    }

    public SchemeRate_t saveSchemeRate(SchemeRate_t data) {
        Long accountId = currentAccountId();
        if (accountId != null)
            data.setAccountId(accountId);
        return schemeRateRepo.save(data);
    }

    public SchemeRate_t updateSchemeRate(Long id, SchemeRate_t data) {
        SchemeRate_t old = schemeRateRepo.findById(id).orElse(null);
        if (old == null)
            return null;
        if (data.getSlabFrom() != null)
            old.setSlabFrom(data.getSlabFrom());
        if (data.getSlabTo() != null)
            old.setSlabTo(data.getSlabTo());
        if (data.getSlabBasis() != null)
            old.setSlabBasis(data.getSlabBasis());
        if (data.getDiscountType() != null)
            old.setDiscountType(data.getDiscountType());
        if (data.getDiscountValue() != null)
            old.setDiscountValue(data.getDiscountValue());
        return schemeRateRepo.save(old);
    }

    public void deleteSchemeRate(Long id) {
        schemeRateRepo.deleteById(id);
    }

    // ─── Free Goods ──────────────────────────────────────────────────────────

    public List<FreeGoods_t> getAllFreeGoods() {
        Long accountId = currentAccountId();
        if (accountId == null)
            return freeGoodsRepo.findAll();
        return freeGoodsRepo.findByAccountId(accountId);
    }

    public FreeGoods_t saveFreeGoods(FreeGoods_t data) {
        Long accountId = currentAccountId();
        if (accountId != null)
            data.setAccountId(accountId);
        return freeGoodsRepo.save(data);
    }

    public FreeGoods_t updateFreeGoods(Long id, FreeGoods_t data) {
        FreeGoods_t old = freeGoodsRepo.findById(id).orElse(null);
        if (old == null)
            return null;
        if (data.getSchemeId() != null)
            old.setSchemeId(data.getSchemeId());
        if (data.getBuyProductId() != null)
            old.setBuyProductId(data.getBuyProductId());
        if (data.getBuyQty() != null)
            old.setBuyQty(data.getBuyQty());
        if (data.getFreeProductId() != null)
            old.setFreeProductId(data.getFreeProductId());
        if (data.getFreeQty() != null)
            old.setFreeQty(data.getFreeQty());
        if (data.getIsSameProduct() != null)
            old.setIsSameProduct(data.getIsSameProduct());
        if (data.getMaxFreeQty() != null)
            old.setMaxFreeQty(data.getMaxFreeQty());
        if (data.getValidFrom() != null)
            old.setValidFrom(data.getValidFrom());
        if (data.getValidTo() != null)
            old.setValidTo(data.getValidTo());
        if (data.getIsActive() != null)
            old.setIsActive(data.getIsActive());
        return freeGoodsRepo.save(old);
    }

    public void deleteFreeGoods(Long id) {
        freeGoodsRepo.deleteById(id);
    }

    // ─── Order Discount ──────────────────────────────────────────────────────

    public List<OrderDiscount_t> getAllOrderDiscounts() {
        Long accountId = currentAccountId();
        if (accountId == null)
            return orderDiscountRepo.findAll();
        return orderDiscountRepo.findByAccountId(accountId);
    }

    public OrderDiscount_t saveOrderDiscount(OrderDiscount_t data) {
        Long accountId = currentAccountId();
        if (accountId != null)
            data.setAccountId(accountId);
        return orderDiscountRepo.save(data);
    }

    public OrderDiscount_t updateOrderDiscount(Long id, OrderDiscount_t data) {
        OrderDiscount_t old = orderDiscountRepo.findById(id).orElse(null);
        if (old == null)
            return null;
        if (data.getSchemeId() != null)
            old.setSchemeId(data.getSchemeId());
        if (data.getName() != null)
            old.setName(data.getName());
        if (data.getMinOrderValue() != null)
            old.setMinOrderValue(data.getMinOrderValue());
        if (data.getMaxOrderValue() != null)
            old.setMaxOrderValue(data.getMaxOrderValue());
        if (data.getDiscountType() != null)
            old.setDiscountType(data.getDiscountType());
        if (data.getDiscountValue() != null)
            old.setDiscountValue(data.getDiscountValue());
        if (data.getCustomerId() != null)
            old.setCustomerId(data.getCustomerId());
        if (data.getValidFrom() != null)
            old.setValidFrom(data.getValidFrom());
        if (data.getValidTo() != null)
            old.setValidTo(data.getValidTo());
        if (data.getIsActive() != null)
            old.setIsActive(data.getIsActive());
        return orderDiscountRepo.save(old);
    }

    public void deleteOrderDiscount(Long id) {
        orderDiscountRepo.deleteById(id);
    }

    // ─── Promotion Calendar ──────────────────────────────────────────────────

    public List<PromotionCalendar_t> getAllPromotions() {
        Long accountId = currentAccountId();
        if (accountId == null)
            return promotionCalendarRepo.findAll();
        return promotionCalendarRepo.findByAccountId(accountId);
    }

    public PromotionCalendar_t savePromotion(PromotionCalendar_t data) {
        Long accountId = currentAccountId();
        if (accountId != null)
            data.setAccountId(accountId);
        return promotionCalendarRepo.save(data);
    }

    public PromotionCalendar_t updatePromotion(Long id, PromotionCalendar_t data) {
        PromotionCalendar_t old = promotionCalendarRepo.findById(id).orElse(null);
        if (old == null)
            return null;
        if (data.getName() != null)
            old.setName(data.getName());
        if (data.getDescription() != null)
            old.setDescription(data.getDescription());
        if (data.getSchemeId() != null)
            old.setSchemeId(data.getSchemeId());
        if (data.getConditionHeaderId() != null)
            old.setConditionHeaderId(data.getConditionHeaderId());
        if (data.getRegion() != null)
            old.setRegion(data.getRegion());
        if (data.getChannel() != null)
            old.setChannel(data.getChannel());
        if (data.getStartDate() != null)
            old.setStartDate(data.getStartDate());
        if (data.getEndDate() != null)
            old.setEndDate(data.getEndDate());
        if (data.getPriority() != null)
            old.setPriority(data.getPriority());
        if (data.getIsActive() != null)
            old.setIsActive(data.getIsActive());
        return promotionCalendarRepo.save(old);
    }

    public void deletePromotion(Long id) {
        promotionCalendarRepo.deleteById(id);
    }
}
