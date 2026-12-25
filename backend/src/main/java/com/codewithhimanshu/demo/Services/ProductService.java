package com.codewithhimanshu.demo.Services;

import com.codewithhimanshu.demo.Repository.ProductOrgAssignmentRepository;
import com.codewithhimanshu.demo.Repository.ProductRepository;
import com.codewithhimanshu.demo.Entity.Product;
import com.codewithhimanshu.demo.Entity.ProductOrgAssignment;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Service
public class ProductService implements WebMvcConfigurer {

	@Autowired
	private ProductRepository Repository;

	@Autowired
	private AppUserServiceImpl appUserService;

	@Autowired
	private ProductOrgAssignmentRepository orgAssignmentRepository;

	@Value("${projectPath}")
	private String projectPath;

	@Override
	public void addResourceHandlers(ResourceHandlerRegistry registry) {
		registry.addResourceHandler("/Files/**").addResourceLocations("file:" + projectPath + "/Files/");
	}

	public Product Savedata(Product data) {
		Long accountId = appUserService.getLoggedInUserAccountId();
		if (accountId != null)
			data.setAccountId(accountId);

		// Duplicate product name validation
		String prodName = data.getProductName() != null && !data.getProductName().trim().isEmpty() 
			? data.getProductName().trim() 
			: (data.getProduct_name() != null ? data.getProduct_name().trim() : null);

		if (prodName != null && !prodName.isEmpty()) {
			data.setProductName(prodName);
			data.setProduct_name(prodName);
			boolean nameExists = (accountId != null)
				? Repository.existsByProductNameIgnoreCaseAndAccountId(prodName, accountId)
				: Repository.existsByProductNameIgnoreCase(prodName);
			if (nameExists) {
				throw new RuntimeException("Product with name '" + prodName + "' already exists.");
			}
		} else {
			throw new RuntimeException("Product name is required.");
		}

		// Duplicate product code validation
		String prodCode = data.getProductCode() != null && !data.getProductCode().trim().isEmpty()
			? data.getProductCode().trim()
			: (data.getProduct_code() != null ? data.getProduct_code().trim() : null);

		if (prodCode != null && !prodCode.isEmpty()) {
			data.setProductCode(prodCode);
			data.setProduct_code(prodCode);
			boolean codeExists = (accountId != null)
				? Repository.existsByProductCodeIgnoreCaseAndAccountId(prodCode, accountId)
				: Repository.existsByProductCodeIgnoreCase(prodCode);
			if (codeExists) {
				throw new RuntimeException("Product with code '" + prodCode + "' already exists.");
			}
		}

		Long userId = currentUserId();
		if (data.getId() == null) {
			data.setCreatedBy(userId);
		}
		data.setUpdatedBy(userId);
		return Repository.save(data);
	}

	public List<Product> getdetails() {
		Long accountId = appUserService.getLoggedInUserAccountId();
		if (accountId == null)
			return Repository.findAll();

		List<Product> homeProducts = Repository.findByAccountId(accountId);

		List<ProductOrgAssignment> assignments = orgAssignmentRepository.findByOrgId(accountId);

		Map<Integer, Product> merged = new LinkedHashMap<>();
		for (Product p : homeProducts) {
			merged.put(p.getId(), p);
		}
		for (ProductOrgAssignment a : assignments) {
			Integer productId = a.getProductId();
			if (productId == null || merged.containsKey(productId)) {
				continue;
			}
			Product assigned = Repository.findById(productId).orElse(null);
			if (assigned != null) {
				merged.put(productId, assigned);
			}
		}

		return new ArrayList<>(merged.values());
	}

	public Product getdetailsbyId(Integer id) {
		return Repository.findById(id).orElse(null);
	}

	public void delete_by_id(Integer id) {
		Repository.deleteById(id);
	}

	public Product update(Product data, Integer id) {
		Product old = Repository.findById(id).orElse(null);
		if (old == null)
			return data;

		// Legacy fields
		if (data.getProduct_owner() != null)
			old.setProduct_owner(data.getProduct_owner());
		if (data.getProduct_code() != null)
			old.setProduct_code(data.getProduct_code());
		if (data.getDescription() != null)
			old.setDescription(data.getDescription());
		if (data.getProduct_name() != null)
			old.setProduct_name(data.getProduct_name());
		if (data.getCategory() != null)
			old.setCategory(data.getCategory());
		if (data.getPrice() != null)
			old.setPrice(data.getPrice());
		if (data.getStatus() != null)
			old.setStatus(data.getStatus());
		if (data.getMrp() != null)
			old.setMrp(data.getMrp());
		if (data.getBarcode() != null)
			old.setBarcode(data.getBarcode());
		if (data.getVariants() != null)
			old.setVariants(data.getVariants());
		if (data.getCategory_hierarchy() != null)
			old.setCategory_hierarchy(data.getCategory_hierarchy());
		if (data.getHsn_code() != null)
			old.setHsn_code(data.getHsn_code());
		if (data.getTax_rate() != null)
			old.setTax_rate(data.getTax_rate());
		if (data.getReturn_policy() != null)
			old.setReturn_policy(data.getReturn_policy());
		if (data.getLoyalty_points_earn() != null)
			old.setLoyalty_points_earn(data.getLoyalty_points_earn());

		// Merged ProductMaster fields
		if (data.getParentProductId() != null)
			old.setParentProductId(data.getParentProductId());
		if (data.getCategoryId() != null)
			old.setCategoryId(data.getCategoryId());
		if (data.getSubCategoryId() != null)
			old.setSubCategoryId(data.getSubCategoryId());
		if (data.getSubSubCategoryId() != null)
			old.setSubSubCategoryId(data.getSubSubCategoryId());
		if (data.getBrandId() != null)
			old.setBrandId(data.getBrandId());
		if (data.getFamilyId() != null)
			old.setFamilyId(data.getFamilyId());
		if (data.getBusinessSegmentId() != null)
			old.setBusinessSegmentId(data.getBusinessSegmentId());
		if (data.getIndustryVerticalId() != null)
			old.setIndustryVerticalId(data.getIndustryVerticalId());
		if (data.getProductCode() != null && !data.getProductCode().trim().isEmpty()) {
			String code = data.getProductCode().trim();
			Optional<Product> dup = (old.getAccountId() != null)
				? Repository.findByAccountIdAndProductCodeIgnoreCase(old.getAccountId(), code)
				: Repository.findByProductCodeIgnoreCase(code);
			if (dup.isPresent() && !dup.get().getId().equals(id)) {
				throw new RuntimeException("Product with code '" + code + "' already exists.");
			}
			old.setProductCode(code);
			old.setProduct_code(code);
		}
		if (data.getSku() != null)
			old.setSku(data.getSku());
		if (data.getProductName() != null && !data.getProductName().trim().isEmpty()) {
			String name = data.getProductName().trim();
			Optional<Product> dup = (old.getAccountId() != null)
				? Repository.findByAccountIdAndProductNameIgnoreCase(old.getAccountId(), name)
				: Repository.findByProductNameIgnoreCase(name);
			if (dup.isPresent() && !dup.get().getId().equals(id)) {
				throw new RuntimeException("Product with name '" + name + "' already exists.");
			}
			old.setProductName(name);
			old.setProduct_name(name);
		}
		if (data.getProductType() != null)
			old.setProductType(data.getProductType());
		if (data.getItemClassification() != null)
			old.setItemClassification(data.getItemClassification());
		if (data.getShortDescription() != null)
			old.setShortDescription(data.getShortDescription());
		if (data.getFeatures() != null)
			old.setFeatures(data.getFeatures());
		if (data.getProductTags() != null)
			old.setProductTags(data.getProductTags());
		if (data.getUnitOfMeasure() != null)
			old.setUnitOfMeasure(data.getUnitOfMeasure());
		if (data.getIsActive() != null)
			old.setIsActive(data.getIsActive());
		if (data.getLaunchDate() != null)
			old.setLaunchDate(data.getLaunchDate());
		if (data.getHsnCode() != null)
			old.setHsnCode(data.getHsnCode());
		if (data.getGstRate() != null)
			old.setGstRate(data.getGstRate());
		if (data.getCountryOfOrigin() != null)
			old.setCountryOfOrigin(data.getCountryOfOrigin());
		if (data.getWebEnabled() != null)
			old.setWebEnabled(data.getWebEnabled());

		// Merged Item Master fields
		if (data.getSkuCode() != null)
			old.setSkuCode(data.getSkuCode());
		if (data.getSubCategory() != null)
			old.setSubCategory(data.getSubCategory());
		if (data.getBrand() != null)
			old.setBrand(data.getBrand());
		if (data.getItemType() != null)
			old.setItemType(data.getItemType());
		if (data.getImUom() != null)
			old.setImUom(data.getImUom());
		if (data.getImTaxRate() != null)
			old.setImTaxRate(data.getImTaxRate());
		if (data.getPurchasePrice() != null)
			old.setPurchasePrice(data.getPurchasePrice());
		if (data.getSellingPrice() != null)
			old.setSellingPrice(data.getSellingPrice());
		if (data.getMinOrderQty() != null)
			old.setMinOrderQty(data.getMinOrderQty());
		if (data.getLeadTimeDays() != null)
			old.setLeadTimeDays(data.getLeadTimeDays());
		if (data.getShelfLife() != null)
			old.setShelfLife(data.getShelfLife());
		if (data.getBatchTracking() != null)
			old.setBatchTracking(data.getBatchTracking());
		if (data.getSerialTracking() != null)
			old.setSerialTracking(data.getSerialTracking());
		if (data.getExpiryTracking() != null)
			old.setExpiryTracking(data.getExpiryTracking());
		if (data.getLabelPrintingRequired() != null)
			old.setLabelPrintingRequired(data.getLabelPrintingRequired());
		if (data.getAgingDaysDeadStock() != null)
			old.setAgingDaysDeadStock(data.getAgingDaysDeadStock());
		if (data.getPosEnabled() != null)
			old.setPosEnabled(data.getPosEnabled());
		if (data.getAutoGenSerialFormat() != null)
			old.setAutoGenSerialFormat(data.getAutoGenSerialFormat());
		if (data.getSellable() != null)
			old.setSellable(data.getSellable());
		if (data.getWebshopEnabled() != null)
			old.setWebshopEnabled(data.getWebshopEnabled());
		if (data.getLocatorEnabled() != null)
			old.setLocatorEnabled(data.getLocatorEnabled());
		if (data.getDefaultSubinventoryId() != null)
			old.setDefaultSubinventoryId(data.getDefaultSubinventoryId());
		if (data.getDefaultLocatorId() != null)
			old.setDefaultLocatorId(data.getDefaultLocatorId());
		if (data.getItemWeight() != null)
			old.setItemWeight(data.getItemWeight());
		if (data.getItemDimensions() != null)
			old.setItemDimensions(data.getItemDimensions());
		if (data.getImStatus() != null)
			old.setImStatus(data.getImStatus());
		if (data.getIsServiceProduct() != null)
			old.setIsServiceProduct(data.getIsServiceProduct());
		if (data.getComponentCode() != null)
			old.setComponentCode(data.getComponentCode());
		if (data.getShippable() != null)
			old.setShippable(data.getShippable());
		if (data.getPaywall() != null)
			old.setPaywall(data.getPaywall());
		if (data.getServiceWorkflowPipeline() != null)
			old.setServiceWorkflowPipeline(data.getServiceWorkflowPipeline());
		if (data.getServiceAttachedCustomers() != null)
			old.setServiceAttachedCustomers(data.getServiceAttachedCustomers());
		if (data.getServiceTerms() != null)
			old.setServiceTerms(data.getServiceTerms());
		if (data.getServiceVideoUrl() != null)
			old.setServiceVideoUrl(data.getServiceVideoUrl());
		if (data.getServiceDocumentsJson() != null)
			old.setServiceDocumentsJson(data.getServiceDocumentsJson());
		if (data.getAvailableQuantity() != null)
			old.setAvailableQuantity(data.getAvailableQuantity());

		// Enterprise Tax Engine attributes
		if (data.getIsTaxApplicable() != null)
			old.setIsTaxApplicable(data.getIsTaxApplicable());
		if (data.getTaxCategory() != null)
			old.setTaxCategory(data.getTaxCategory());
		if (data.getTaxCode() != null)
			old.setTaxCode(data.getTaxCode());
		if (data.getTaxTreatment() != null)
			old.setTaxTreatment(data.getTaxTreatment());
		if (data.getIsTaxInclusive() != null)
			old.setIsTaxInclusive(data.getIsTaxInclusive());
		if (data.getTaxEffectiveFrom() != null)
			old.setTaxEffectiveFrom(data.getTaxEffectiveFrom());
		if (data.getTaxEffectiveTo() != null)
			old.setTaxEffectiveTo(data.getTaxEffectiveTo());
		if (data.getTaxOverrideAllowed() != null)
			old.setTaxOverrideAllowed(data.getTaxOverrideAllowed());
		if (data.getTaxOverrideRate() != null)
			old.setTaxOverrideRate(data.getTaxOverrideRate());

		old.setUpdatedBy(currentUserId());

		return Repository.save(old);
	}

	public Product updateImage(Integer id, String imagePath) {
		Product old = Repository.findById(id).orElse(null);
		if (old == null)
			return null;

		old.setProduct_image(imagePath);
		old.setProductImage(imagePath);
		old.setUpdatedBy(currentUserId());
		return Repository.save(old);
	}

	public Product save(Product data) {
		return Savedata(data);
	}

	public List<Product> getAll() {
		return getdetails();
	}

	public Product getById(Integer id) {
		return getdetailsbyId(id);
	}

	public void deleteById(Integer id) {
		delete_by_id(id);
	}

	public List<Product> getByCategory(Integer categoryId) {
		Long accountId = appUserService.getLoggedInUserAccountId();
		return Repository.findByAccountIdAndCategoryId(accountId, categoryId);
	}

	public List<Product> getBySubCategory(Integer subCategoryId) {
		Long accountId = appUserService.getLoggedInUserAccountId();
		return Repository.findByAccountIdAndSubCategoryId(accountId, subCategoryId);
	}

	public List<Product> getByBrand(Integer brandId) {
		Long accountId = appUserService.getLoggedInUserAccountId();
		return Repository.findByAccountIdAndBrandId(accountId, brandId);
	}

	public boolean isSkuDuplicate(String productCode, Long accountId) {
		return Repository.existsByProductCodeAndAccountId(productCode, accountId);
	}

	public List<Product> getByImStatus(String imStatus) {
		Long accountId = appUserService.getLoggedInUserAccountId();
		return Repository.findByAccountIdAndImStatus(accountId, imStatus);
	}

	public List<Product> getBySubCategoryName(String subCategory) {
		Long accountId = appUserService.getLoggedInUserAccountId();
		return Repository.findByAccountIdAndSubCategoryIgnoreCase(accountId, subCategory);
	}

	public Product createItemMasterStyle(Product item) {
		Long accountId = appUserService.getLoggedInUserAccountId();

		if (item.getSkuCode() == null || item.getSkuCode().isBlank())
			throw new RuntimeException("SKU Code is mandatory.");

		String sku = item.getSkuCode().trim().toUpperCase();

		if (Repository.existsBySkuCodeAndAccountId(sku, accountId))
			throw new RuntimeException("Duplicate SKU Code: " + sku + ". Each SKU must be unique.");

		if (item.getProductName() == null || item.getProductName().isBlank())
			throw new RuntimeException("Product Name is mandatory.");
		if (item.getCategory() == null || item.getCategory().isBlank())
			throw new RuntimeException("Category is mandatory.");
		if (item.getImUom() == null || item.getImUom().isBlank())
			throw new RuntimeException("Unit of Measure (UOM) is mandatory.");

		item.setSkuCode(sku);
		if (accountId != null)
			item.setAccountId(accountId);
		if (item.getImStatus() == null || item.getImStatus().isBlank())
			item.setImStatus("ACTIVE");

		Long userId = currentUserId();
		if (item.getId() == null) {
			item.setCreatedBy(userId);
		}
		item.setUpdatedBy(userId);

		return Repository.save(item);
	}

	public Product toggleImStatus(Integer id) {
		Product item = getdetailsbyId(id);
		if (item == null)
			throw new RuntimeException("Product not found: " + id);
		String next = "ACTIVE".equals(item.getImStatus()) ? "INACTIVE" : "ACTIVE";
		item.setImStatus(next);
		item.setUpdatedBy(currentUserId());
		return Repository.save(item);
	}

	private Long currentUserId() {
		try {
			return appUserService.getLoggedInUserId();
		} catch (Exception e) {
			return null;
		}
	}
}