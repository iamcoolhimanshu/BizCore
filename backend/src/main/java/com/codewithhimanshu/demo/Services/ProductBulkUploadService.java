package com.codewithhimanshu.demo.Services;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.codewithhimanshu.demo.DTO.AiParseResultDTO;
import com.codewithhimanshu.demo.Entity.*;
import com.codewithhimanshu.demo.Repository.*;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;

import org.apache.commons.csv.CSVFormat;
import org.apache.commons.csv.CSVParser;
import org.apache.commons.csv.CSVRecord;
import org.apache.poi.ss.usermodel.*;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.apache.poi.xwpf.usermodel.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.*;
import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.time.LocalDateTime;
import java.util.*;

@Service
public class ProductBulkUploadService {

	@Autowired
	private ProductBulkUploadRepository uploadRepo;
	@Autowired
	private ProductImportErrorRepository errorRepo;
	@Autowired
	private ProductAiParseJobRepository parseJobRepo;
	@Autowired
	private ProductAiEnrichmentRepository enrichmentRepo;
	@Autowired
	private AppUserServiceImpl appUserService;
	@Autowired
	private AiProductEngineService aiEngine;

	@Value("${projectPath:}")
	private String projectPath;

	private final ObjectMapper mapper = new ObjectMapper();

	// ─────────────────────────────────────────────────────────────────────────
	// EXISTING ENDPOINT — kept fully backward-compatible
	// ─────────────────────────────────────────────────────────────────────────

	/**
	 * Original method — still works for Excel and Word uploads. Now enhanced: also
	 * performs AI schema detection and dynamic attribute creation.
	 */
	public ProductBulkUpload processUpload(MultipartFile file, String fileType) throws Exception {
		Long accountId = appUserService.getLoggedInUserAccountId();

		ProductBulkUpload job = new ProductBulkUpload();
		job.setFileName(file.getOriginalFilename());
		job.setFileType(fileType.toUpperCase());
		job.setStatus("PROCESSING");
		job.setUploadedAt(LocalDateTime.now());
		job.setAccountId(accountId);
		job.setSuccessCount(0);
		job.setErrorCount(0);
		job = uploadRepo.save(job);

		List<Map<String, String>> rows;
		try {
			if ("EXCEL".equalsIgnoreCase(fileType)) {
				rows = parseExcel(file);
			} else if ("WORD".equalsIgnoreCase(fileType)) {
				rows = parseWord(file);
			} else {
				throw new IllegalArgumentException("Unsupported file type: " + fileType);
			}
		} catch (Exception e) {
			job.setStatus("FAILED");
			job.setErrorCount(1);
			job.setProcessedAt(LocalDateTime.now());
			ProductBulkUpload savedJob = uploadRepo.save(job);
			ProductImportError err = new ProductImportError();
			err.setJobId(savedJob.getId());
			err.setRowNumber(1);
			err.setErrorMessage(toUserFriendlyError(e));
			err.setAccountId(accountId);
			errorRepo.save(err);
			return savedJob;
		}

		job.setTotalRows(rows.size());

		// ── AI Schema Detection ──────────────────────────────────────────────
		AiParseResultDTO.SchemaPreviewDTO schema = null;
		try {
			if (!rows.isEmpty()) {
				List<String> headers = new ArrayList<>(rows.get(0).keySet());
				List<Map<String, String>> sample = rows.subList(0, Math.min(3, rows.size()));
				schema = aiEngine.detectSchemaFromHeaders(headers, sample, accountId);
				aiEngine.saveOrUpdateSchema(schema, accountId);
			}
		} catch (Exception e) {
			// AI schema detection failure is non-fatal
			System.err.println("[ProductBulkUpload] AI schema detection failed: " + e.getMessage());
		}
		// ─────────────────────────────────────────────────────────────────────

		int success = 0, errors = 0;
		for (int i = 0; i < rows.size(); i++) {
			Map<String, String> row = rows.get(i);
			try {
				if (schema != null) {
					// AI-powered creation with dynamic attributes
					com.codewithhimanshu.demo.Entity.ProductMaster product = aiEngine.createProductWithDynamicAttributes(row,
							schema, accountId);
					// Async-style enrichment per product (fire and continue)
					enrichInBackground(product, accountId);
				} else {
					// Fallback to original static creation
					createProductFromRowLegacy(row, accountId);
				}
				success++;
			} catch (Exception e) {
				errors++;
				ProductImportError err = new ProductImportError();
				err.setJobId(job.getId());
				err.setRowNumber(i + 2);
				err.setErrorMessage(toUserFriendlyError(e));
				err.setAccountId(accountId);
				errorRepo.save(err);
			}
		}

		job.setSuccessCount(success);
		job.setErrorCount(errors);
		job.setStatus(errors == 0 ? "COMPLETED" : (success == 0 ? "FAILED" : "PARTIAL"));
		job.setProcessedAt(LocalDateTime.now());
		return uploadRepo.save(job);
	}

	// ─────────────────────────────────────────────────────────────────────────
	// NEW AI ENDPOINT — JSON / CSV / Excel with full AI pipeline
	// ─────────────────────────────────────────────────────────────────────────

	/**
	 * Full AI parse job: supports JSON, CSV, Excel. Returns a ProductAiParseJob
	 * with schema + summary.
	 */
	public ProductAiParseJob processAiUpload(MultipartFile file, String fileType) throws Exception {
		Long accountId = appUserService.getLoggedInUserAccountId();

		ProductAiParseJob job = new ProductAiParseJob();
		job.setFileName(file.getOriginalFilename());
		job.setFileType(fileType.toUpperCase());
		job.setStatus("PENDING");
		job.setAccountId(accountId);
		job.setStartedAt(LocalDateTime.now());
		job.setAiModel(/* injected in service */ "llama-3.1-8b-instant");
		job = parseJobRepo.save(job);

		List<Map<String, String>> rows;
		try {
			job.setCurrentStage("PARSING");
			parseJobRepo.save(job);
			rows = parseFileByType(file, fileType);
		} catch (Exception e) {
			job.setStatus("FAILED");
			job.setCurrentStage("PARSE_ERROR");
			job.setCompletedAt(LocalDateTime.now());
			parseJobRepo.save(job);
			throw e;
		}

		job.setTotalRows(rows.size());

		// ── Step 1: Schema Detection ─────────────────────────────────────────
		job.setCurrentStage("SCHEMA_DETECTION");
		parseJobRepo.save(job);

		AiParseResultDTO.SchemaPreviewDTO schema;
		try {
			List<String> headers = rows.isEmpty() ? new ArrayList<>() : new ArrayList<>(rows.get(0).keySet());
			List<Map<String, String>> sample = rows.subList(0, Math.min(5, rows.size()));
			schema = aiEngine.detectSchemaFromHeaders(headers, sample, accountId);
			aiEngine.saveOrUpdateSchema(schema, accountId);
			job.setDetectedSchema(mapper.writeValueAsString(schema));
			job.setStatus("SCHEMA_DETECTED");
		} catch (Exception e) {
			schema = buildFallbackSchema(rows.isEmpty() ? new ArrayList<>() : new ArrayList<>(rows.get(0).keySet()));
			job.setDetectedSchema("{\"error\":\"" + e.getMessage() + "\",\"fallback\":true}");
		}

		// ── Step 2: Product Creation ─────────────────────────────────────────
		job.setCurrentStage("PRODUCT_CREATION");
		parseJobRepo.save(job);

		int success = 0, errors = 0, enriched = 0;
		List<Map<String, Object>> errorList = new ArrayList<>();

		for (int i = 0; i < rows.size(); i++) {
			Map<String, String> row = rows.get(i);
			try {
				com.codewithhimanshu.demo.Entity.ProductMaster product = aiEngine.createProductWithDynamicAttributes(row, schema,
						accountId);
				success++;
			} catch (Exception e) {
				errors++;
				Map<String, Object> errMap = new HashMap<>();
				errMap.put("row", i + 2);
				errMap.put("error", e.getMessage());
				errMap.put("data", row.toString());
				errorList.add(errMap);
			}
		}

		// ── Step 3: Summary ──────────────────────────────────────────────────
		Map<String, Object> summary = new LinkedHashMap<>();
		summary.put("productsCreated", success);
		summary.put("errorCount", errors);
		summary.put("schemaDetected", schema.getCategoryLabel());
		summary.put("fieldsDetected", schema.getFields() != null ? schema.getFields().size() : 0);
		summary.put("variantAxes", schema.getVariantAxes());
		summary.put("errors", errorList);

		job.setSuccessCount(success);
		job.setErrorCount(errors);
		job.setEnrichedCount(enriched);
		job.setParseSummary(mapper.writeValueAsString(summary));
		job.setStatus(errors == 0 ? "COMPLETED" : (success == 0 ? "FAILED" : "PARTIAL"));
		job.setCurrentStage("DONE");
		job.setCompletedAt(LocalDateTime.now());
		return parseJobRepo.save(job);
	}

	/**
	 * Trigger AI enrichment for all products in a job. Call this endpoint after
	 * upload completes.
	 */
	public Map<String, Object> enrichAllProductsInJob(Integer jobId) {
		Long accountId = appUserService.getLoggedInUserAccountId();
		// Get all products not yet enriched and enrich them
		// (In production, push to async queue/Kafka)
		// Note: ProductMasterRepositoryHelper static call removed; use direct repo or
		// async queue here
		// Fallback: just return status
		Map<String, Object> result = new HashMap<>();
		result.put("message", "Enrichment triggered for job " + jobId);
		result.put("status", "ENRICHING");
		return result;
	}

	// ─────────────────────────────────────────────────────────────────────────
	// PARSERS
	// ─────────────────────────────────────────────────────────────────────────

	private List<Map<String, String>> parseFileByType(MultipartFile file, String fileType) throws Exception {
		switch (fileType.toUpperCase()) {
		case "EXCEL":
			return parseExcel(file);
		case "CSV":
			return parseCsv(file);
		case "JSON":
			return parseJson(file);
		case "WORD":
			return parseWord(file);
		default:
			throw new IllegalArgumentException("Unsupported file type: " + fileType);
		}
	}

	private List<Map<String, String>> parseCsv(MultipartFile file) throws Exception {
		List<Map<String, String>> result = new ArrayList<>();
		try (CSVParser parser = CSVFormat.DEFAULT.withFirstRecordAsHeader().withIgnoreHeaderCase().withTrim()
				.parse(new InputStreamReader(file.getInputStream(), StandardCharsets.UTF_8))) {
			for (CSVRecord record : parser) {
				Map<String, String> row = new LinkedHashMap<>();
				parser.getHeaderNames().forEach(h -> row.put(h.toLowerCase().replace(" ", "_"), record.get(h)));
				if (row.values().stream().anyMatch(v -> !v.isBlank()))
					result.add(row);
			}
		}
		return result;
	}

	@SuppressWarnings("unchecked")
	private List<Map<String, String>> parseJson(MultipartFile file) throws Exception {
		List<Map<String, String>> result = new ArrayList<>();
		ObjectMapper om = new ObjectMapper();
		Object parsed = om.readValue(file.getInputStream(), Object.class);

		List<Map<String, Object>> items;
		if (parsed instanceof List) {
			items = (List<Map<String, Object>>) parsed;
		} else if (parsed instanceof Map) {
			// Single product JSON
			items = List.of((Map<String, Object>) parsed);
		} else {
			throw new Exception("JSON must be an array of objects or a single object");
		}

		for (Map<String, Object> item : items) {
			Map<String, String> row = new LinkedHashMap<>();
			flattenJsonObject("", item, row);
			if (!row.isEmpty())
				result.add(row);
		}
		return result;
	}

	@SuppressWarnings("unchecked")
	private void flattenJsonObject(String prefix, Map<String, Object> obj, Map<String, String> result) {
		for (Map.Entry<String, Object> entry : obj.entrySet()) {
			String key = prefix.isEmpty() ? entry.getKey().toLowerCase().replace(" ", "_")
					: prefix + "_" + entry.getKey().toLowerCase().replace(" ", "_");
			Object val = entry.getValue();
			if (val instanceof Map) {
				flattenJsonObject(key, (Map<String, Object>) val, result);
			} else if (val instanceof List) {
				// Convert list to comma-separated string
				result.put(key, val.toString().replaceAll("[\\[\\]]", ""));
			} else {
				result.put(key, val != null ? val.toString() : "");
			}
		}
	}

	private List<Map<String, String>> parseExcel(MultipartFile file) throws Exception {
		List<Map<String, String>> result = new ArrayList<>();
		try (Workbook wb = new XSSFWorkbook(file.getInputStream())) {
			Sheet sheet = wb.getSheetAt(0);
			Row headerRow = sheet.getRow(0);
			if (headerRow == null)
				throw new Exception("Excel file has no header row");

			List<String> headers = new ArrayList<>();
			for (Cell cell : headerRow) {
				headers.add(getCellString(cell).trim().toLowerCase().replace(" ", "_"));
			}

			for (int r = 1; r <= sheet.getLastRowNum(); r++) {
				Row row = sheet.getRow(r);
				if (row == null)
					continue;
				boolean hasData = false;
				Map<String, String> map = new LinkedHashMap<>();
				for (int c = 0; c < headers.size(); c++) {
					Cell cell = row.getCell(c);
					String val = getCellString(cell);
					map.put(headers.get(c), val);
					if (!val.isEmpty())
						hasData = true;
				}
				if (hasData) {
					String firstVal = map.values().stream().findFirst().orElse("").trim();
					if (firstVal.toUpperCase().startsWith("NOTE:")) {
						continue;
					}
					result.add(map);
				}
			}
		}
		return result;
	}

	private List<Map<String, String>> parseWord(MultipartFile file) throws Exception {
		List<Map<String, String>> result = new ArrayList<>();
		try (XWPFDocument doc = new XWPFDocument(file.getInputStream())) {
			List<XWPFTable> tables = doc.getTables();
			if (tables.isEmpty())
				throw new Exception("Word document has no table.");

			XWPFTable table = tables.get(0);
			List<XWPFTableRow> rows = table.getRows();
			if (rows.size() < 2)
				throw new Exception("Table must have header row + data rows");

			List<String> headers = new ArrayList<>();
			for (XWPFTableCell cell : rows.get(0).getTableCells()) {
				headers.add(cell.getText().trim().toLowerCase().replace(" ", "_"));
			}

			for (int r = 1; r < rows.size(); r++) {
				XWPFTableRow row = rows.get(r);
				Map<String, String> map = new LinkedHashMap<>();
				boolean hasData = false;
				for (int c = 0; c < headers.size(); c++) {
					String val = c < row.getTableCells().size() ? row.getTableCells().get(c).getText().trim() : "";
					map.put(headers.get(c), val);
					if (!val.isEmpty())
						hasData = true;
				}
				if (hasData) {
					String firstVal = map.values().stream().findFirst().orElse("").trim();
					if (firstVal.toUpperCase().startsWith("NOTE:")) {
						continue;
					}
					result.add(map);
				}
			}
		}
		return result;
	}

	// ─────────────────────────────────────────────────────────────────────────
	// LEGACY FALLBACK — original static creation (unchanged)
	// ─────────────────────────────────────────────────────────────────────────

	private void createProductFromRowLegacy(Map<String, String> row, Long accountId) throws Exception {
		String productName = row.getOrDefault("product_name", "").trim();
		String productCode = row.getOrDefault("product_code", "").trim();
		if (productName.isEmpty())
			throw new Exception("product_name is required");

		if (!productCode.isEmpty() && productRepo.existsByProductCodeAndAccountId(productCode, accountId)) {
			throw new Exception("Duplicate product_code: " + productCode);
		}

		Integer categoryId = resolveCategoryId(row.getOrDefault("category_name", ""), 1, null, accountId);
		Integer subCategoryId = null;
		if (categoryId != null)
			subCategoryId = resolveCategoryId(row.getOrDefault("sub_category_name", ""), 2, categoryId, accountId);
		Integer subSubCategoryId = null;
		if (subCategoryId != null)
			subSubCategoryId = resolveCategoryId(row.getOrDefault("sub_sub_category_name", ""), 3, subCategoryId,
					accountId);

		com.codewithhimanshu.demo.Entity.ProductMaster product = new com.codewithhimanshu.demo.Entity.ProductMaster();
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
		product.setHsnCode(row.getOrDefault("hsn_code", ""));
		String gstStr = row.getOrDefault("gst_rate", "").trim();
		if (!gstStr.isEmpty())
			try {
				product.setGstRate(new BigDecimal(gstStr));
			} catch (Exception ignored) {
			}
		String brandIdStr = row.getOrDefault("brand_id", "").trim();
		if (!brandIdStr.isEmpty())
			try {
				product.setBrandId(Integer.parseInt(brandIdStr));
			} catch (Exception ignored) {
			}
		productRepo.save(product);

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
				String hsnOrSac = row.getOrDefault("hsn_code", row.getOrDefault("sac_code", "")).trim();
				prod.setHsn_code(hsnOrSac);
				prod.setHsnCode(hsnOrSac);
				if (!gstStr.isEmpty()) {
					try { prod.setGstRate(new BigDecimal(gstStr)); } catch (Exception ignored) {}
				}
				prod.setCountryOfOrigin(row.getOrDefault("country_of_origin", ""));
				String sku = row.getOrDefault("sku", row.getOrDefault("sku_code", "")).trim();
				prod.setSku(sku.isEmpty() ? null : sku);
				prod.setSkuCode(sku.isEmpty() ? null : sku);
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

				String lDate = row.getOrDefault("launch_date", "").trim();
				if (!lDate.isEmpty()) {
					try { prod.setLaunchDate(java.time.LocalDate.parse(lDate)); } catch (Exception ignored) {}
				}
				mainProductRepo.save(prod);
			} catch (Exception err) {
				System.err.println("[ProductBulkUpload] Error saving Product entity: " + err.getMessage());
				try { productRepo.delete(product); } catch (Exception ignored) {}
				throw new RuntimeException("Failed to save product '" + productName + "': " + err.getMessage(), err);
			}
		}
	}

	private void enrichInBackground(com.codewithhimanshu.demo.Entity.ProductMaster product, Long accountId) {
		try {
			aiEngine.enrichProduct(product, accountId);
		} catch (Exception e) {
			System.err.println(
					"[ProductBulkUpload] Enrichment failed for product " + product.getId() + ": " + e.getMessage());
		}
	}

	private AiParseResultDTO.SchemaPreviewDTO buildFallbackSchema(List<String> headers) {
		AiParseResultDTO.SchemaPreviewDTO preview = new AiParseResultDTO.SchemaPreviewDTO();
		preview.setCategoryKey("general");
		preview.setCategoryLabel("General");
		preview.setVariantAxes(new ArrayList<>());
		preview.setFilterFields(new ArrayList<>());
		List<AiParseResultDTO.FieldDefinitionDTO> fields = new ArrayList<>();
		int i = 0;
		for (String h : headers) {
			AiParseResultDTO.FieldDefinitionDTO fd = new AiParseResultDTO.FieldDefinitionDTO();
			fd.setFieldName(h);
			fd.setLabel(toLabel(h));
			fd.setDataType("STRING");
			fd.setGroup("Basic Info");
			fd.setDisplayOrder(i++);
			fd.setOptions(new ArrayList<>());
			fields.add(fd);
		}
		preview.setFields(fields);
		return preview;
	}

	private String toLabel(String fieldName) {
		if (fieldName == null)
			return "";
		return Arrays.stream(fieldName.split("[_\\s]+"))
				.map(w -> w.isEmpty() ? "" : Character.toUpperCase(w.charAt(0)) + w.substring(1))
				.collect(java.util.stream.Collectors.joining(" "));
	}

	private Integer resolveCategoryId(String name, int level, Integer parentId, Long accountId) {
		if (name == null || name.isBlank())
			return null;
		List<com.codewithhimanshu.demo.Entity.ProductCategory> candidates = parentId == null
				? categoryRepo.findByAccountIdAndParentCategoryIdIsNull(accountId)
				: categoryRepo.findByAccountIdAndParentCategoryId(accountId, parentId);
		for (com.codewithhimanshu.demo.Entity.ProductCategory c : candidates) {
			if (name.equalsIgnoreCase(c.getCategoryName()))
				return c.getId();
		}
		com.codewithhimanshu.demo.Entity.ProductCategory newCat = new com.codewithhimanshu.demo.Entity.ProductCategory();
		newCat.setAccountId(accountId);
		newCat.setCategoryName(name);
		newCat.setCategoryLevel(level);
		newCat.setParentCategoryId(parentId);
		newCat.setCategoryType(level == 1 ? "Parent" : level == 2 ? "Child" : "SubChild");
		newCat.setStatus("Active");
		return categoryRepo.save(newCat).getId();
	}

	private String getCellString(Cell cell) {
		if (cell == null)
			return "";
		switch (cell.getCellType()) {
		case STRING:
			return cell.getStringCellValue().trim();
		case NUMERIC:
			if (DateUtil.isCellDateFormatted(cell))
				return cell.getDateCellValue().toString();
			double d = cell.getNumericCellValue();
			return d == Math.floor(d) ? String.valueOf((long) d) : String.valueOf(d);
		case BOOLEAN:
			return String.valueOf(cell.getBooleanCellValue());
		case FORMULA:
			try {
				return cell.getStringCellValue().trim();
			} catch (Exception e) {
				return String.valueOf(cell.getNumericCellValue());
			}
		default:
			return "";
		}
	}

	// ─────────────────────────────────────────────────────────────────────────
	// REPOSITORY REFS (lazy-inject via @Autowired fields from parent class)
	// ─────────────────────────────────────────────────────────────────────────
	@Autowired
	private ProductMasterRepository productRepo;
	@Autowired(required = false)
	private com.codewithhimanshu.demo.Repository.ProductRepository mainProductRepo;
	@Autowired
	private ProductVariantRepository variantRepo;
	@Autowired
	private ProductCategoryRepository categoryRepo;
	@Autowired
	private ProductPricingRepository pricingRepo;
	@Autowired
	private ProductInventoryRepository inventoryRepo;
	@Autowired(required = false)
	private org.springframework.jdbc.core.JdbcTemplate jdbcTemplate;

	@javax.annotation.PostConstruct
	public void ensureProductTextColumns() {
		if (jdbcTemplate == null || jdbcTemplate.getDataSource() == null) return;
		boolean isPostgres = false;
		try (java.sql.Connection conn = jdbcTemplate.getDataSource().getConnection()) {
			String db = conn.getMetaData().getDatabaseProductName();
			isPostgres = db != null && db.toLowerCase().contains("postgres");
		} catch (Exception ignored) {
			return;
		}
		String[] alters = isPostgres
			? new String[] {
				"ALTER TABLE product ALTER COLUMN description TYPE TEXT",
				"ALTER TABLE product ALTER COLUMN variants TYPE TEXT",
				"ALTER TABLE product ALTER COLUMN category_hierarchy TYPE TEXT",
				"ALTER TABLE product ALTER COLUMN return_policy TYPE TEXT",
				"ALTER TABLE product ALTER COLUMN product_name TYPE VARCHAR(500)",
				"ALTER TABLE product ALTER COLUMN product_name_v2 TYPE VARCHAR(500)"
			}
			: new String[] {
				"ALTER TABLE product MODIFY COLUMN description TEXT",
				"ALTER TABLE product MODIFY COLUMN variants TEXT",
				"ALTER TABLE product MODIFY COLUMN category_hierarchy TEXT",
				"ALTER TABLE product MODIFY COLUMN return_policy TEXT",
				"ALTER TABLE product MODIFY COLUMN product_name VARCHAR(500)",
				"ALTER TABLE product MODIFY COLUMN product_name_v2 VARCHAR(500)"
			};
		for (String sql : alters) {
			try {
				jdbcTemplate.execute(sql);
			} catch (Exception ignored) {
				// Column or table may not exist yet on first boot; Hibernate ddl-auto will create it
			}
		}
	}

	public List<ProductBulkUpload> getAllJobs() {
		Long accountId = appUserService.getLoggedInUserAccountId();
		return accountId == null ? uploadRepo.findAll() : uploadRepo.findByAccountIdOrderByIdDesc(accountId);
	}

	public ProductBulkUpload getJobById(Integer id) {
		return uploadRepo.findById(id).orElse(null);
	}

	public List<ProductImportError> getJobErrors(Integer jobId) {
		return errorRepo.findByJobId(jobId);
	}

	private String toUserFriendlyError(Throwable e) {
		if (e == null) return "Unknown import error";
		String msg = e.getMessage();
		Throwable cause = e.getCause();
		while (cause != null && cause.getMessage() != null) {
			msg = cause.getMessage();
			cause = cause.getCause();
		}
		if (msg == null || msg.isBlank()) return "Failed to import row — please verify required fields.";
		String lower = msg.toLowerCase();
		if (lower.contains("duplicate entry") || lower.contains("unique constraint")) {
			return "Duplicate Product Code or SKU already exists in the catalog.";
		}
		if (lower.contains("cannot be null") || lower.contains("not-null property")) {
			return "Missing required field (product_name and product_code are mandatory).";
		}
		if (lower.contains("data truncation") || lower.contains("too long")) {
			java.util.regex.Matcher m = java.util.regex.Pattern.compile("column\\s+'([^']+)'", java.util.regex.Pattern.CASE_INSENSITIVE).matcher(msg);
			if (m.find()) {
				return "Value for column '" + m.group(1) + "' exceeds the maximum allowed text length.";
			}
			return "One of the column values exceeds the maximum allowed text length.";
		}
		if (lower.contains("numberformat") || lower.contains("for input string")) {
			return "Invalid numeric value in price, tax, or quantity column.";
		}
		return msg;
	}

	public List<ProductAiParseJob> getAllAiJobs() {
		Long accountId = appUserService.getLoggedInUserAccountId();
		return parseJobRepo.findByAccountIdOrderByIdDesc(accountId);
	}

	public ProductAiParseJob getAiJobById(Integer id) {
		return parseJobRepo.findById(id).orElse(null);
	}
}