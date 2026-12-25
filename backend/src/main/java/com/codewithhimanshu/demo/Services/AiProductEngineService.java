package com.codewithhimanshu.demo.Services;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ArrayNode;
import com.fasterxml.jackson.databind.node.ObjectNode;
import com.codewithhimanshu.demo.DTO.AiParseResultDTO;
import com.codewithhimanshu.demo.Entity.*;
import com.codewithhimanshu.demo.Repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class AiProductEngineService {

	@Autowired
	private ProductSchemaDefinitionRepository schemaRepo;
	@Autowired
	private ProductDynamicAttributeRepository dynamicAttrRepo;
	@Autowired
	private ProductAiEnrichmentRepository enrichmentRepo;
	@Autowired
	private ProductAiParseJobRepository parseJobRepo;
	@Autowired
	private ProductMasterRepository productRepo;
	@Autowired(required = false)
	private com.codewithhimanshu.demo.Repository.ProductRepository mainProductRepo;
	@Autowired
	private ProductVariantRepository variantRepo;
	@Autowired
	private ProductCategoryRepository categoryRepo;
	@Autowired
	private ProductImportErrorRepository errorRepo;
	@Autowired(required = false)
	private com.codewithhimanshu.users.service1.AppUserServiceImpl appUserService;

	@Value("${GROQ_API_KEY:}")
	private String groqApiKey;

	@Value("${model:llama-3.3-70b-versatile}")
	private String groqModel;

	private static final String GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions";
	private final ObjectMapper mapper = new ObjectMapper();

	public AiParseResultDTO.SchemaPreviewDTO detectSchemaFromHeaders(List<String> headers,
			List<Map<String, String>> sampleRows, Long accountId) {

		String prompt = buildSchemaDetectionPrompt(headers, sampleRows);
		String aiResponse = callGroq(prompt);

		return parseSchemaResponse(aiResponse, headers);
	}

	private String buildSchemaDetectionPrompt(List<String> headers, List<Map<String, String>> sampleRows) {
		StringBuilder sb = new StringBuilder();
		sb.append(
				"You are a product catalog AI. Analyze these column headers and sample data from a product upload file.\n\n");
		sb.append("HEADERS: ").append(String.join(", ", headers)).append("\n\n");

		if (!sampleRows.isEmpty()) {
			sb.append("SAMPLE DATA (first 3 rows):\n");
			int count = 0;
			for (Map<String, String> row : sampleRows) {
				if (count++ >= 3)
					break;
				sb.append(row.toString()).append("\n");
			}
		}

		sb.append("\nRespond ONLY with valid JSON (no markdown, no explanation):\n");
		sb.append("{\n");
		sb.append("  \"detectedCategory\": \"<category name e.g. Electronics, Fashion, Furniture>\",\n");
		sb.append("  \"confidence\": <0.0-1.0>,\n");
		sb.append("  \"fields\": [\n");
		sb.append("    {\n");
		sb.append("      \"fieldName\": \"<original column header normalized>\",\n");
		sb.append("      \"label\": \"<human readable label>\",\n");
		sb.append("      \"dataType\": \"<STRING|NUMBER|BOOLEAN|DATE|LIST>\",\n");
		sb.append("      \"required\": <true|false>,\n");
		sb.append("      \"filterable\": <true|false>,\n");
		sb.append("      \"searchable\": <true|false>,\n");
		sb.append("      \"unit\": \"<unit if numeric, else empty string>\",\n");
		sb.append("      \"group\": \"<Basic Info|Technical Specs|Dimensions|Pricing|Inventory>\",\n");
		sb.append("      \"displayOrder\": <integer>\n");
		sb.append("    }\n");
		sb.append("  ],\n");
		sb.append("  \"variantAxes\": [\"<field names that define product variants e.g. color, size, storage>\"],\n");
		sb.append("  \"filterFields\": [\"<field names that should be shown as filters on listing page>\"]\n");
		sb.append("}\n\n");
		sb.append("Rules:\n");
		sb.append("- product_name, product_code, sku are ALWAYS Basic Info group\n");
		sb.append("- price/mrp/sale_price fields are Pricing group\n");
		sb.append("- quantity/warehouse/inventory fields are Inventory group\n");
		sb.append("- technical attributes (ram, storage, battery, size, color, material) are Technical Specs\n");
		sb.append("- filterable=true for: category, brand, color, size, storage, ram, material, status\n");
		sb.append("- variantAxes should only contain visual/configurable attributes like color, size, storage\n");

		return sb.toString();
	}

	private AiParseResultDTO.SchemaPreviewDTO parseSchemaResponse(String aiResponse, List<String> originalHeaders) {
		AiParseResultDTO.SchemaPreviewDTO preview = new AiParseResultDTO.SchemaPreviewDTO();
		try {
			String cleaned = cleanJson(aiResponse);
			JsonNode root = mapper.readTree(cleaned);

			String category = root.path("detectedCategory").asText("General");
			preview.setCategoryKey(normalize(category));
			preview.setCategoryLabel(category);

			List<AiParseResultDTO.FieldDefinitionDTO> fields = new ArrayList<>();
			JsonNode fieldsNode = root.path("fields");
			int order = 0;
			if (fieldsNode.isArray()) {
				for (JsonNode f : fieldsNode) {
					AiParseResultDTO.FieldDefinitionDTO fd = new AiParseResultDTO.FieldDefinitionDTO();
					fd.setFieldName(f.path("fieldName").asText());
					fd.setLabel(f.path("label").asText(fd.getFieldName()));
					fd.setDataType(f.path("dataType").asText("STRING"));
					fd.setRequired(f.path("required").asBoolean(false));
					fd.setFilterable(f.path("filterable").asBoolean(false));
					fd.setSearchable(f.path("searchable").asBoolean(false));
					fd.setUnit(f.path("unit").asText(""));
					fd.setGroup(f.path("group").asText("Basic Info"));
					fd.setDisplayOrder(f.path("displayOrder").asInt(order));
					fd.setOptions(new ArrayList<>());
					fields.add(fd);
					order++;
				}
			}
			preview.setFields(fields);

			List<String> variantAxes = new ArrayList<>();
			JsonNode vaNode = root.path("variantAxes");
			if (vaNode.isArray()) {
				for (JsonNode v : vaNode)
					variantAxes.add(v.asText());
			}
			preview.setVariantAxes(variantAxes);

			List<String> filterFields = new ArrayList<>();
			JsonNode ffNode = root.path("filterFields");
			if (ffNode.isArray()) {
				for (JsonNode v : ffNode)
					filterFields.add(v.asText());
			}
			preview.setFilterFields(filterFields);

		} catch (Exception e) {
			// Fallback: treat all headers as STRING fields
			preview.setCategoryKey("general");
			preview.setCategoryLabel("General");
			preview.setFields(originalHeaders.stream().map(h -> {
				AiParseResultDTO.FieldDefinitionDTO fd = new AiParseResultDTO.FieldDefinitionDTO();
				fd.setFieldName(h);
				fd.setLabel(toLabel(h));
				fd.setDataType("STRING");
				fd.setGroup("Basic Info");
				fd.setOptions(new ArrayList<>());
				return fd;
			}).collect(Collectors.toList()));
			preview.setVariantAxes(new ArrayList<>());
			preview.setFilterFields(new ArrayList<>());
		}
		return preview;
	}

	public ProductSchemaDefinition saveOrUpdateSchema(AiParseResultDTO.SchemaPreviewDTO preview, Long accountId)
			throws Exception {

		Optional<ProductSchemaDefinition> existing = schemaRepo.findByAccountIdAndCategoryKey(accountId,
				preview.getCategoryKey());

		ProductSchemaDefinition schema = existing.orElse(new ProductSchemaDefinition());
		schema.setAccountId(accountId);
		schema.setCategoryKey(preview.getCategoryKey());
		schema.setCategoryLabel(preview.getCategoryLabel());
		schema.setFieldDefinitions(mapper.writeValueAsString(preview.getFields()));
		schema.setFilterFields(mapper.writeValueAsString(preview.getFilterFields()));

		Map<String, Object> variantAxesMap = new HashMap<>();
		variantAxesMap.put("axes", preview.getVariantAxes());
		schema.setVariantAxes(mapper.writeValueAsString(variantAxesMap));
		schema.setSchemaSource(existing.isPresent() ? "AI_REFINED" : "AI_GENERATED");
		schema.setSchemaVersion(existing.map(s -> s.getSchemaVersion() + 1).orElse(1));
		schema.setIsActive(true);

		return schemaRepo.save(schema);
	}

	public ProductMaster createProductWithDynamicAttributes(Map<String, String> row,
			AiParseResultDTO.SchemaPreviewDTO schema, Long accountId) throws Exception {

		// --- Core product fields ---
		String productName = row.getOrDefault("product_name", row.getOrDefault("name", "")).trim();
		if (productName.isEmpty())
			throw new Exception("product_name is required");

		String productCode = row.getOrDefault("product_code", row.getOrDefault("code", "")).trim();
		if (!productCode.isEmpty() && productRepo.existsByProductCodeAndAccountId(productCode, accountId)) {
			throw new Exception("Duplicate product_code: " + productCode);
		}

		Integer categoryId = resolveCategoryId(
				row.getOrDefault("category_name", row.getOrDefault("category", schema.getCategoryLabel())), 1, null,
				accountId);
		Integer subCategoryId = null;
		if (categoryId != null) {
			String subCat = row.getOrDefault("sub_category_name", row.getOrDefault("sub_category", ""));
			subCategoryId = resolveCategoryId(subCat, 2, categoryId, accountId);
		}
		Integer subSubCategoryId = null;
		if (subCategoryId != null) {
			String subSubCat = row.getOrDefault("sub_sub_category_name", row.getOrDefault("sub_sub_category", ""));
			subSubCategoryId = resolveCategoryId(subSubCat, 3, subCategoryId, accountId);
		}

		ProductMaster product = new ProductMaster();
		product.setAccountId(accountId);
		product.setProductName(productName);
		product.setProductCode(productCode.isEmpty() ? null : productCode);
		product.setCategoryId(categoryId);
		product.setSubCategoryId(subCategoryId);
		product.setSubSubCategoryId(subSubCategoryId);
		product.setProductType(row.getOrDefault("product_type", "Stock Item"));
		product.setItemClassification(row.getOrDefault("item_classification", null));
		product.setStatus(row.getOrDefault("status", "Active"));
		product.setDescription(row.getOrDefault("description", ""));
		product.setUnitOfMeasure(row.getOrDefault("unit_of_measure", "Each"));
		product.setIsActive(true);
		String hsnOrSac = row.getOrDefault("hsn_code", row.getOrDefault("sac_code", "")).trim();
		product.setHsnCode(hsnOrSac);
		product.setCountryOfOrigin(row.getOrDefault("country_of_origin", ""));
		String skuCodeVal = row.getOrDefault("sku", row.getOrDefault("sku_code", "")).trim();
		if (!skuCodeVal.isEmpty()) product.setSku(skuCodeVal);

		String brandIdStr = row.getOrDefault("brand_id", "").trim();
		if (!brandIdStr.isEmpty()) {
			try { product.setBrandId(Integer.parseInt(brandIdStr)); } catch (Exception ignored) {}
		}
		String launchDateStr = row.getOrDefault("launch_date", "").trim();
		if (!launchDateStr.isEmpty()) {
			try { product.setLaunchDate(java.time.LocalDate.parse(launchDateStr)); } catch (Exception ignored) {}
		}

		String gstStr = row.getOrDefault("gst_rate", "").trim();
		if (!gstStr.isEmpty()) {
			try {
				product.setGstRate(new java.math.BigDecimal(gstStr));
			} catch (Exception ignored) {
			}
		}

		product = productRepo.save(product);

		// Also persist into main Product table so it appears immediately on /Product
		if (mainProductRepo != null) {
			try {
				com.codewithhimanshu.demo.Entity.Product prod = new com.codewithhimanshu.demo.Entity.Product();
				prod.setAccountId(accountId);
				prod.setProduct_name(productName);
				prod.setProductName(productName);
				prod.setProduct_code(productCode.isEmpty() ? null : productCode);
				prod.setProductCode(productCode.isEmpty() ? null : productCode);
				prod.setComponentCode(row.getOrDefault("component_code", ""));
				prod.setCategoryId(categoryId);
				prod.setSubCategoryId(subCategoryId);
				prod.setSubSubCategoryId(subSubCategoryId);
				if (!brandIdStr.isEmpty()) {
					try { prod.setBrandId(Integer.parseInt(brandIdStr)); } catch (Exception ignored) {}
				}
				prod.setProductType(row.getOrDefault("product_type", "Stock Item"));
				prod.setItemClassification(row.getOrDefault("item_classification", null));
				prod.setStatus(row.getOrDefault("status", "Active"));
				prod.setDescription(row.getOrDefault("description", ""));
				prod.setUnitOfMeasure(row.getOrDefault("unit_of_measure", "Each"));
				prod.setProduct_active(true);
				prod.setIsActive(true);
				prod.setHsn_code(hsnOrSac);
				prod.setHsnCode(hsnOrSac);
				if (!gstStr.isEmpty()) {
					try { prod.setGstRate(new java.math.BigDecimal(gstStr)); } catch (Exception ignored) {}
				}
				prod.setCountryOfOrigin(row.getOrDefault("country_of_origin", ""));
				prod.setSku(skuCodeVal.isEmpty() ? null : skuCodeVal);
				prod.setSkuCode(skuCodeVal.isEmpty() ? null : skuCodeVal);
				prod.setBarcode(row.getOrDefault("barcode", ""));

				String purPrice = row.getOrDefault("purchase_price", "").trim();
				if (!purPrice.isEmpty()) {
					try { prod.setPurchasePrice(Double.parseDouble(purPrice)); } catch (Exception ignored) {}
				}
				String sellPrice = row.getOrDefault("selling_price", row.getOrDefault("sale_price", "")).trim();
				if (!sellPrice.isEmpty()) {
					try { prod.setSellingPrice(Double.parseDouble(sellPrice)); } catch (Exception ignored) {}
				}
				String mrpVal = row.getOrDefault("mrp", "").trim();
				if (!mrpVal.isEmpty()) {
					prod.setMrp(mrpVal);
					prod.setPrice(mrpVal);
				}
				String imTax = row.getOrDefault("im_tax_rate", "").trim();
				if (!imTax.isEmpty()) {
					try { prod.setImTaxRate(Double.parseDouble(imTax)); } catch (Exception ignored) {}
				}
				String minQty = row.getOrDefault("min_order_qty", "").trim();
				if (!minQty.isEmpty()) {
					try { prod.setMinOrderQty(Double.parseDouble(minQty)); } catch (Exception ignored) {}
				}
				String leadTime = row.getOrDefault("lead_time_days", "").trim();
				if (!leadTime.isEmpty()) {
					try { prod.setLeadTimeDays(Integer.parseInt(leadTime)); } catch (Exception ignored) {}
				}
				String shelfLife = row.getOrDefault("shelf_life", "").trim();
				if (!shelfLife.isEmpty()) {
					try { prod.setShelfLife(Integer.parseInt(shelfLife)); } catch (Exception ignored) {}
				}
				String weight = row.getOrDefault("item_weight", row.getOrDefault("weight", "")).trim();
				if (!weight.isEmpty()) {
					try { prod.setItemWeight(Double.parseDouble(weight)); } catch (Exception ignored) {}
				}
				prod.setItemDimensions(row.getOrDefault("item_dimensions", ""));
				String aging = row.getOrDefault("aging_days_dead_stock", "").trim();
				if (!aging.isEmpty()) {
					try { prod.setAgingDaysDeadStock(Integer.parseInt(aging)); } catch (Exception ignored) {}
				}
				prod.setAutoGenSerialFormat(row.getOrDefault("auto_gen_serial_format", ""));
				String srv = row.getOrDefault("is_service_product", "").trim();
				if (!srv.isEmpty()) {
					boolean isS = Boolean.parseBoolean(srv) || "1".equals(srv) || "yes".equalsIgnoreCase(srv) || "true".equalsIgnoreCase(srv);
					prod.setIsServiceProduct(isS);
					prod.setServiceProduct(isS);
				}
				String batchTrk = row.getOrDefault("batch_tracking", "").trim();
				if (!batchTrk.isEmpty()) prod.setBatchTracking(Boolean.parseBoolean(batchTrk) || "yes".equalsIgnoreCase(batchTrk) || "true".equalsIgnoreCase(batchTrk));
				String serTrk = row.getOrDefault("serial_tracking", "").trim();
				if (!serTrk.isEmpty()) prod.setSerialTracking(Boolean.parseBoolean(serTrk) || "yes".equalsIgnoreCase(serTrk) || "true".equalsIgnoreCase(serTrk));
				String expTrk = row.getOrDefault("expiry_tracking", "").trim();
				if (!expTrk.isEmpty()) prod.setExpiryTracking(Boolean.parseBoolean(expTrk) || "yes".equalsIgnoreCase(expTrk) || "true".equalsIgnoreCase(expTrk));
				String sellable = row.getOrDefault("sellable", "").trim();
				if (!sellable.isEmpty()) prod.setSellable(Boolean.parseBoolean(sellable) || "yes".equalsIgnoreCase(sellable) || "true".equalsIgnoreCase(sellable));
				String shippable = row.getOrDefault("shippable", "").trim();
				if (!shippable.isEmpty()) prod.setShippable(Boolean.parseBoolean(shippable) || "yes".equalsIgnoreCase(shippable) || "true".equalsIgnoreCase(shippable));
				String webEn = row.getOrDefault("web_enabled", "").trim();
				if (!webEn.isEmpty()) prod.setWebEnabled(Boolean.parseBoolean(webEn) || "yes".equalsIgnoreCase(webEn) || "true".equalsIgnoreCase(webEn));
				String posEn = row.getOrDefault("pos_enabled", "").trim();
				if (!posEn.isEmpty()) prod.setPosEnabled(Boolean.parseBoolean(posEn) || "yes".equalsIgnoreCase(posEn) || "true".equalsIgnoreCase(posEn));
				String payw = row.getOrDefault("paywall", "").trim();
				if (!payw.isEmpty()) prod.setPaywall(Boolean.parseBoolean(payw) || "yes".equalsIgnoreCase(payw) || "true".equalsIgnoreCase(payw));

				if (!launchDateStr.isEmpty()) {
					try { prod.setLaunchDate(java.time.LocalDate.parse(launchDateStr)); } catch (Exception ignored) {}
				}
				mainProductRepo.save(prod);
			} catch (Exception err) {
				System.err.println("[AiProductEngine] Error saving Product entity: " + err.getMessage());
				try { productRepo.delete(product); } catch (Exception ignored) {}
				throw new RuntimeException("Failed to save product '" + productName + "': " + err.getMessage(), err);
			}
		}

		// --- Dynamic attributes for everything NOT a core field ---
		Set<String> coreFields = Set.of("product_name", "name", "product_code", "code", "category_name", "category",
				"sub_category_name", "sub_category", "sub_sub_category_name", "product_type", "item_classification", "status", "description",
				"unit_of_measure", "hsn_code", "sac_code", "gst_rate", "brand_id", "sku", "sku_code", "barcode", "color", "size", "material",
				"mrp", "sale_price", "purchase_price", "selling_price", "weight", "item_weight", "item_dimensions", "warehouse_id", "reorder_level",
				"min_order_qty", "lead_time_days", "shelf_life", "aging_days_dead_stock", "auto_gen_serial_format", "currency", "launch_date",
				"country_of_origin", "component_code", "im_tax_rate", "is_service_product", "batch_tracking", "serial_tracking", "expiry_tracking",
				"sellable", "shippable", "web_enabled", "pos_enabled", "paywall");

		// Build a map from fieldName → FieldDefinitionDTO for quick lookup
		Map<String, AiParseResultDTO.FieldDefinitionDTO> fieldDefMap = new HashMap<>();
		if (schema.getFields() != null) {
			for (AiParseResultDTO.FieldDefinitionDTO fd : schema.getFields()) {
				fieldDefMap.put(fd.getFieldName(), fd);
			}
		}
		Set<String> variantAxisSet = new HashSet<>(
				schema.getVariantAxes() != null ? schema.getVariantAxes() : new ArrayList<>());

		int displayOrder = 0;
		for (Map.Entry<String, String> entry : row.entrySet()) {
			String key = entry.getKey().trim().toLowerCase();
			String value = entry.getValue();
			if (value == null || value.isBlank())
				continue;
			if (coreFields.contains(key))
				continue;

			AiParseResultDTO.FieldDefinitionDTO fd = fieldDefMap.get(key);

			ProductDynamicAttribute attr = new ProductDynamicAttribute();
			attr.setAccountId(accountId);
			attr.setProductId(product.getId());
			attr.setAttrKey(key);
			attr.setAttrLabel(fd != null ? fd.getLabel() : toLabel(key));
			attr.setAttrValue(value.trim());
			attr.setDataType(fd != null ? fd.getDataType() : inferDataType(value));
			attr.setUnit(fd != null ? fd.getUnit() : "");
			attr.setIsFilterable(fd != null ? fd.isFilterable() : false);
			attr.setIsSearchable(fd != null ? fd.isSearchable() : false);
			attr.setAttrGroup(fd != null ? fd.getGroup() : "Technical Specs");
			attr.setDisplayOrder(fd != null ? fd.getDisplayOrder() : displayOrder);
			dynamicAttrRepo.save(attr);
			displayOrder++;
		}

		// --- Variant if SKU present ---
		String sku = row.getOrDefault("sku", "").trim();
		if (!sku.isEmpty()) {
			ProductVariant variant = new ProductVariant();
			variant.setAccountId(accountId);
			variant.setProductId(product.getId());
			variant.setSku(sku);
			variant.setBarcode(row.getOrDefault("barcode", ""));
			variant.setColor(row.getOrDefault("color", ""));
			variant.setSize(row.getOrDefault("size", ""));
			variant.setMaterial(row.getOrDefault("material", ""));
			try {
				String mrpStr = row.getOrDefault("mrp", "").trim();
				if (!mrpStr.isEmpty())
					variant.setMrp(new java.math.BigDecimal(mrpStr));
				String spStr = row.getOrDefault("sale_price", "").trim();
				if (!spStr.isEmpty())
					variant.setSalePrice(new java.math.BigDecimal(spStr));
			} catch (Exception ignored) {
			}
			variant.setStatus("Active");
			variantRepo.save(variant);
		}

		return product;
	}

	public ProductAiEnrichment enrichProduct(ProductMaster product, Long accountId) {
		Optional<ProductAiEnrichment> existing = enrichmentRepo.findByProductIdAndAccountId(product.getId(), accountId);
		ProductAiEnrichment enrichment = existing.orElse(new ProductAiEnrichment());
		enrichment.setAccountId(accountId);
		enrichment.setProductId(product.getId());
		enrichment.setEnrichmentStatus("PROCESSING");
		enrichment.setAiModelUsed(groqModel);
		enrichment = enrichmentRepo.save(enrichment);

		try {
			// Gather dynamic attributes for context
			List<ProductDynamicAttribute> attrs = dynamicAttrRepo
					.findByProductIdOrderByDisplayOrderAsc(product.getId());
			Map<String, String> specMap = new LinkedHashMap<>();
			for (ProductDynamicAttribute a : attrs) {
				specMap.put(a.getAttrLabel() != null ? a.getAttrLabel() : a.getAttrKey(), a.getAttrValue());
			}

			String prompt = buildEnrichmentPrompt(product, specMap);
			String aiResponse = callGroq(prompt);
			String cleaned = cleanJson(aiResponse);
			enrichment.setRawAiResponse(aiResponse);

			JsonNode root = mapper.readTree(cleaned);

			enrichment.setAiDescription(root.path("description").asText(""));
			enrichment.setAiSummary(root.path("summary").asText(""));
			enrichment.setSeoSlug(root.path("slug").asText(""));
			enrichment.setSeoTitle(root.path("seoTitle").asText(""));
			enrichment.setSeoMetaDescription(root.path("metaDescription").asText(""));

			// Tags
			JsonNode tagsNode = root.path("tags");
			List<String> tags = new ArrayList<>();
			if (tagsNode.isArray())
				for (JsonNode t : tagsNode)
					tags.add(t.asText());
			enrichment.setAiTags(mapper.writeValueAsString(tags));

			// Keywords
			JsonNode kwNode = root.path("keywords");
			List<String> keywords = new ArrayList<>();
			if (kwNode.isArray())
				for (JsonNode k : kwNode)
					keywords.add(k.asText());
			enrichment.setAiKeywords(mapper.writeValueAsString(keywords));

			// Category suggestion
			JsonNode catNode = root.path("categorySuggestion");
			if (!catNode.isMissingNode()) {
				Map<String, Object> catSug = new HashMap<>();
				catSug.put("categoryName", catNode.path("categoryName").asText(""));
				catSug.put("subCategory", catNode.path("subCategory").asText(""));
				catSug.put("subSubCategory", catNode.path("subSubCategory").asText(""));
				catSug.put("confidence", catNode.path("confidence").asDouble(0.0));
				enrichment.setAiCategorySuggestion(mapper.writeValueAsString(catSug));
			}

			// Variant axes
			JsonNode vaNode = root.path("variantAxes");
			List<String> va = new ArrayList<>();
			if (vaNode.isArray())
				for (JsonNode v : vaNode)
					va.add(v.asText());
			enrichment.setAiVariantAxes(mapper.writeValueAsString(va));

			// Duplicate check (heuristic only — no actual DB search to keep it fast)
			Map<String, Object> dupCheck = new HashMap<>();
			dupCheck.put("isDuplicate", false);
			dupCheck.put("similarProductIds", new ArrayList<>());
			dupCheck.put("similarityScore", 0.0);
			enrichment.setAiDuplicateCheck(mapper.writeValueAsString(dupCheck));

			enrichment.setEnrichmentStatus("DONE");

		} catch (Exception e) {
			enrichment.setEnrichmentStatus("FAILED");
			enrichment.setRawAiResponse("ERROR: " + e.getMessage());
		}

		return enrichmentRepo.save(enrichment);
	}

	private String buildEnrichmentPrompt(ProductMaster product, Map<String, String> specs) {
		StringBuilder sb = new StringBuilder();
		sb.append("You are a product catalog AI. Generate enrichment data for this product.\n\n");
		sb.append("Product Name: ").append(product.getProductName()).append("\n");
		if (product.getDescription() != null && !product.getDescription().isBlank())
			sb.append("Existing Description: ").append(product.getDescription()).append("\n");
		if (product.getProductType() != null)
			sb.append("Product Type: ").append(product.getProductType()).append("\n");
		if (product.getItemClassification() != null)
			sb.append("Item Classification: ").append(product.getItemClassification()).append("\n");
		if (!specs.isEmpty()) {
			sb.append("Specifications:\n");
			specs.forEach((k, v) -> sb.append("  ").append(k).append(": ").append(v).append("\n"));
		}

		sb.append("\nRespond ONLY with valid JSON (no markdown, no explanation):\n");
		sb.append("{\n");
		sb.append("  \"description\": \"<detailed 3-4 sentence SEO-optimized product description>\",\n");
		sb.append("  \"summary\": \"<1-2 line product summary for listing cards>\",\n");
		sb.append("  \"slug\": \"<url-safe-slug-from-product-name>\",\n");
		sb.append("  \"seoTitle\": \"<Buy {ProductName} - {key benefit} | BestStore>\",\n");
		sb.append("  \"metaDescription\": \"<150 char meta description>\",\n");
		sb.append("  \"tags\": [\"tag1\", \"tag2\", \"tag3\", \"tag4\", \"tag5\"],\n");
		sb.append("  \"keywords\": [\"keyword1\", \"keyword2\", \"keyword3\"],\n");
		sb.append("  \"categorySuggestion\": {\n");
		sb.append("    \"categoryName\": \"<top level category>\",\n");
		sb.append("    \"subCategory\": \"<sub category>\",\n");
		sb.append("    \"subSubCategory\": \"<sub sub category>\",\n");
		sb.append("    \"confidence\": <0.0-1.0>\n");
		sb.append("  },\n");
		sb.append("  \"variantAxes\": [\"<fields that define variants e.g. color, size, storage>\"]\n");
		sb.append("}\n");
		return sb.toString();
	}

	public ProductSchemaDefinition getSchemaForCategory(String categoryKey, Long accountId) {
		return schemaRepo.findByAccountIdAndCategoryKey(accountId, normalize(categoryKey)).orElse(null);
	}

	public List<ProductSchemaDefinition> getAllSchemas(Long accountId) {
		return schemaRepo.findByAccountIdAndIsActiveTrue(accountId);
	}

	public Map<String, Object> getProductAttributeMap(Integer productId) {
		List<ProductDynamicAttribute> attrs = dynamicAttrRepo.findByProductIdOrderByDisplayOrderAsc(productId);
		Map<String, Object> result = new LinkedHashMap<>();

		// Group by attrGroup
		Map<String, List<Map<String, Object>>> grouped = new LinkedHashMap<>();
		for (ProductDynamicAttribute attr : attrs) {
			String group = attr.getAttrGroup() != null ? attr.getAttrGroup() : "Other";
			grouped.computeIfAbsent(group, k -> new ArrayList<>());
			Map<String, Object> fieldMap = new LinkedHashMap<>();
			fieldMap.put("key", attr.getAttrKey());
			fieldMap.put("label", attr.getAttrLabel());
			fieldMap.put("value", attr.getAttrValue());
			fieldMap.put("dataType", attr.getDataType());
			fieldMap.put("unit", attr.getUnit());
			fieldMap.put("filterable", attr.getIsFilterable());
			grouped.get(group).add(fieldMap);
		}
		result.put("groups", grouped);
		result.put("flat", attrs.stream().collect(Collectors.toMap(ProductDynamicAttribute::getAttrKey,
				ProductDynamicAttribute::getAttrValue, (a, b) -> a, LinkedHashMap::new)));
		return result;
	}

	public com.codewithhimanshu.demo.DTO.ProductEnrichmentDTO getEnrichmentDTO(Integer productId, Long accountId)
			throws Exception {
		Optional<ProductAiEnrichment> opt = enrichmentRepo.findByProductIdAndAccountId(productId, accountId);
		if (opt.isEmpty())
			return null;
		ProductAiEnrichment e = opt.get();
		com.codewithhimanshu.demo.DTO.ProductEnrichmentDTO dto = new com.codewithhimanshu.demo.DTO.ProductEnrichmentDTO();
		dto.setProductId(productId);
		dto.setEnrichmentStatus(e.getEnrichmentStatus());
		dto.setAiDescription(e.getAiDescription());
		dto.setAiSummary(e.getAiSummary());
		dto.setSeoSlug(e.getSeoSlug());
		dto.setSeoTitle(e.getSeoTitle());
		dto.setSeoMetaDescription(e.getSeoMetaDescription());

		if (e.getAiTags() != null)
			dto.setAiTags(mapper.readValue(e.getAiTags(), new TypeReference<List<String>>() {
			}));
		if (e.getAiKeywords() != null)
			dto.setAiKeywords(mapper.readValue(e.getAiKeywords(), new TypeReference<List<String>>() {
			}));
		if (e.getAiVariantAxes() != null)
			dto.setVariantAxes(mapper.readValue(e.getAiVariantAxes(), new TypeReference<List<String>>() {
			}));

		if (e.getAiCategorySuggestion() != null) {
			JsonNode cn = mapper.readTree(e.getAiCategorySuggestion());
			com.codewithhimanshu.demo.DTO.ProductEnrichmentDTO.CategorySuggestionDTO cs = new com.codewithhimanshu.demo.DTO.ProductEnrichmentDTO.CategorySuggestionDTO();
			cs.setCategoryName(cn.path("categoryName").asText(""));
			cs.setSubCategory(cn.path("subCategory").asText(""));
			cs.setSubSubCategory(cn.path("subSubCategory").asText(""));
			cs.setConfidence(cn.path("confidence").asDouble(0.0));
			dto.setCategorySuggestion(cs);
		}

		if (e.getAiDuplicateCheck() != null) {
			JsonNode dc = mapper.readTree(e.getAiDuplicateCheck());
			com.codewithhimanshu.demo.DTO.ProductEnrichmentDTO.DuplicateCheckDTO dupDto = new com.codewithhimanshu.demo.DTO.ProductEnrichmentDTO.DuplicateCheckDTO();
			dupDto.setDuplicate(dc.path("isDuplicate").asBoolean(false));
			dupDto.setSimilarityScore(dc.path("similarityScore").asDouble(0.0));
			dto.setDuplicateCheck(dupDto);
		}

		return dto;
	}

	public String callGroq(String userPrompt) {
		try {
			String activeKey = null;
			String activeModel = (groqModel != null && !groqModel.isBlank()) ? groqModel : "llama-3.3-70b-versatile";
			if (appUserService != null) {
				try {
					com.codewithhimanshu.users.entity1.AppUser user = appUserService.getLoggedInUser();
					if (user != null && user.getAiGroqKey() != null && !user.getAiGroqKey().isBlank()
							&& !user.getAiGroqKey().startsWith("xxxx") && !user.getAiGroqKey().contains("•")) {
						activeKey = user.getAiGroqKey().trim();
						if (user.getAiGroqModel() != null && !user.getAiGroqModel().isBlank()) {
							activeModel = user.getAiGroqModel().trim();
						}
					}
				} catch (Exception ignored) {
				}
			}
			if (activeKey == null || activeKey.isBlank()) {
				activeKey = groqApiKey;
			}
			if (activeKey == null || activeKey.isBlank()) {
				throw new RuntimeException("Groq API key not configured. Please set your API key in System Settings → AI Configuration.");
			}
			URL url = new URL(GROQ_API_URL);
			HttpURLConnection conn = (HttpURLConnection) url.openConnection();
			conn.setRequestMethod("POST");
			conn.setRequestProperty("Content-Type", "application/json");
			conn.setRequestProperty("Authorization", "Bearer " + activeKey);
			conn.setDoOutput(true);
			conn.setConnectTimeout(30000);
			conn.setReadTimeout(60000);

			ObjectNode body = mapper.createObjectNode();
			body.put("model", activeModel);
			body.put("max_tokens", 2000);
			body.put("temperature", 0.2);
			ArrayNode messages = body.putArray("messages");
			ObjectNode msg = messages.addObject();
			msg.put("role", "user");
			msg.put("content", userPrompt);

			try (OutputStream os = conn.getOutputStream()) {
				os.write(mapper.writeValueAsBytes(body));
			}

			int code = conn.getResponseCode();
			StringBuilder response = new StringBuilder();
			try (BufferedReader br = new BufferedReader(new InputStreamReader(
					code == 200 ? conn.getInputStream() : conn.getErrorStream(), StandardCharsets.UTF_8))) {
				String line;
				while ((line = br.readLine()) != null)
					response.append(line);
			}

			if (code != 200) {
				throw new RuntimeException("Groq API error " + code + ": " + response);
			}

			JsonNode resp = mapper.readTree(response.toString());
			return resp.path("choices").get(0).path("message").path("content").asText();

		} catch (Exception e) {
			throw new RuntimeException("Groq call failed: " + e.getMessage(), e);
		}
	}

	private String cleanJson(String raw) {
		if (raw == null)
			return "{}";
		raw = raw.trim();
		if (raw.startsWith("```")) {
			int start = raw.indexOf('\n');
			int end = raw.lastIndexOf("```");
			if (start != -1 && end > start)
				raw = raw.substring(start + 1, end).trim();
		}
		// Find first { or [
		int jsonStart = -1;
		for (int i = 0; i < raw.length(); i++) {
			char c = raw.charAt(i);
			if (c == '{' || c == '[') {
				jsonStart = i;
				break;
			}
		}
		if (jsonStart > 0)
			raw = raw.substring(jsonStart);
		// Find last } or ]
		int jsonEnd = Math.max(raw.lastIndexOf('}'), raw.lastIndexOf(']'));
		if (jsonEnd != -1 && jsonEnd < raw.length() - 1)
			raw = raw.substring(0, jsonEnd + 1);
		return raw;
	}

	private String normalize(String s) {
		if (s == null)
			return "general";
		return s.trim().toLowerCase().replaceAll("[^a-z0-9]+", "_");
	}

	private String toLabel(String fieldName) {
		if (fieldName == null)
			return "";
		return Arrays.stream(fieldName.split("[_\\s]+"))
				.map(w -> w.isEmpty() ? "" : Character.toUpperCase(w.charAt(0)) + w.substring(1))
				.collect(Collectors.joining(" "));
	}

	private String inferDataType(String value) {
		if (value == null || value.isBlank())
			return "STRING";
		try {
			Long.parseLong(value.trim());
			return "NUMBER";
		} catch (Exception ignored) {
		}
		try {
			Double.parseDouble(value.trim());
			return "NUMBER";
		} catch (Exception ignored) {
		}
		if (value.equalsIgnoreCase("true") || value.equalsIgnoreCase("false"))
			return "BOOLEAN";
		return "STRING";
	}

	private Integer resolveCategoryId(String name, int level, Integer parentId, Long accountId) {
		if (name == null || name.isBlank())
			return null;
		List<ProductCategory> candidates = parentId == null
				? categoryRepo.findByAccountIdAndParentCategoryIdIsNull(accountId)
				: categoryRepo.findByAccountIdAndParentCategoryId(accountId, parentId);
		for (ProductCategory c : candidates) {
			if (name.equalsIgnoreCase(c.getCategoryName()))
				return c.getId();
		}
		ProductCategory newCat = new ProductCategory();
		newCat.setAccountId(accountId);
		newCat.setCategoryName(name);
		newCat.setCategoryLevel(level);
		newCat.setParentCategoryId(parentId);
		newCat.setCategoryType(level == 1 ? "Parent" : level == 2 ? "Child" : "SubChild");
		newCat.setStatus("Active");
		return categoryRepo.save(newCat).getId();
	}
}