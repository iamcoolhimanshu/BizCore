package com.codewithhimanshu.demo.Controllers;

import com.codewithhimanshu.config.FileUploadProperties;
import com.codewithhimanshu.demo.DTO.AiParseResultDTO;
import com.codewithhimanshu.demo.DTO.ProductEnrichmentDTO;
import com.codewithhimanshu.demo.Entity.*;
import com.codewithhimanshu.demo.Repository.ProductMasterRepository;
import com.codewithhimanshu.demo.Services.AiProductEngineService;
import com.codewithhimanshu.demo.Services.ProductBulkUploadService;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Paths;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/ProductBulkUpload")
@CrossOrigin("*")
public class ProductBulkUploadController {

	@Autowired
	private ProductBulkUploadService service;
	@Autowired
	private AiProductEngineService aiEngine;
	@Autowired
	private AppUserServiceImpl appUserService;
	@Autowired
	private ProductMasterRepository productRepository;
	@Autowired
	private FileUploadProperties fileUploadProperties;

	private static final String RELATIVE_DIR = "/uploads/products";

	@PostMapping(value = "", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
	public ResponseEntity<?> uploadUnified(@RequestParam("file") MultipartFile file) {
		try {
			String name = file.getOriginalFilename();
			if (name == null)
				return ResponseEntity.badRequest().body(Map.of("error", "No filename"));
			String lower = name.toLowerCase();
			String fileType;
			if (lower.endsWith(".xlsx") || lower.endsWith(".xls"))
				fileType = "EXCEL";
			else if (lower.endsWith(".docx"))
				fileType = "WORD";
			else
				return ResponseEntity.badRequest().body(Map.of("error", "Only .xlsx, .xls, .docx allowed"));
			return ResponseEntity.ok(service.processUpload(file, fileType));
		} catch (Exception e) {
			return ResponseEntity.status(500).body(Map.of("error", e.getMessage()));
		}
	}

	@PostMapping(value = "/images", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
	public ResponseEntity<Map<String, Object>> uploadBulkImages(@RequestParam("images") MultipartFile file,
			@RequestParam("productCode") String productCode) {

		Map<String, Object> response = new HashMap<>();

		if (file.isEmpty()) {
			response.put("error", "File is empty");
			return ResponseEntity.badRequest().body(response);
		}
		if (productCode == null || productCode.isBlank()) {
			response.put("error", "productCode is required");
			return ResponseEntity.badRequest().body(response);
		}

		String contentType = file.getContentType();
		if (contentType == null || (!contentType.equals("image/jpeg") && !contentType.equals("image/png")
				&& !contentType.equals("image/webp"))) {
			response.put("error", "Only JPG, PNG, WebP images are allowed");
			return ResponseEntity.badRequest().body(response);
		}
		if (file.getSize() > 5 * 1024 * 1024) {
			response.put("error", "File size must be under 5MB");
			return ResponseEntity.badRequest().body(response);
		}

		// Find product by code
		com.codewithhimanshu.demo.Entity.ProductMaster product = productRepository.findByProductCode(productCode.trim())
				.orElse(null);
		if (product == null) {
			response.put("error", "No product found with code: " + productCode);
			response.put("productCode", productCode);
			return ResponseEntity.status(404).body(response);
		}

		try {
			String uploadDir = fileUploadProperties.getProductsPath();
			File dir = new File(uploadDir);
			if (!dir.exists())
				dir.mkdirs();

			// Delete old image if exists
			if (product.getProductImage() != null) {
				try {
					Files.deleteIfExists(Paths.get(uploadDir + new File(product.getProductImage()).getName()));
				} catch (IOException ignored) {
				}
			}

			String original = file.getOriginalFilename();
			String ext = (original != null && original.contains("."))
					? original.substring(original.lastIndexOf(".")).toLowerCase()
					: ".jpg";
			String fileName = "product_" + product.getId() + "_" + UUID.randomUUID().toString().substring(0, 8) + ext;

			Files.write(Paths.get(uploadDir, fileName), file.getBytes());
			String relativePath = RELATIVE_DIR + "/" + fileName;
			product.setProductImage(relativePath);
			productRepository.save(product);

			response.put("message", "Image uploaded successfully");
			response.put("image_url", relativePath);
			response.put("productCode", productCode);
			response.put("productId", product.getId());
			return ResponseEntity.ok(response);

		} catch (IOException e) {
			response.put("error", "Failed to save image: " + e.getMessage());
			return ResponseEntity.status(500).body(response);
		}
	}

	@PostMapping(value = "/excel", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
	public ResponseEntity<ProductBulkUpload> uploadExcel(@RequestParam("file") MultipartFile file) {
		try {
			String name = file.getOriginalFilename();
			if (name == null || (!name.endsWith(".xlsx") && !name.endsWith(".xls")))
				return ResponseEntity.badRequest().build();
			return ResponseEntity.ok(service.processUpload(file, "EXCEL"));
		} catch (Exception e) {
			return ResponseEntity.status(500).build();
		}
	}

	@PostMapping(value = "/word", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
	public ResponseEntity<ProductBulkUpload> uploadWord(@RequestParam("file") MultipartFile file) {
		try {
			String name = file.getOriginalFilename();
			if (name == null || !name.endsWith(".docx"))
				return ResponseEntity.badRequest().build();
			return ResponseEntity.ok(service.processUpload(file, "WORD"));
		} catch (Exception e) {
			return ResponseEntity.status(500).build();
		}
	}

	@GetMapping("")
	public List<ProductBulkUpload> getAll() {
		return service.getAllJobs();
	}

	@GetMapping("/{id}")
	public ResponseEntity<ProductBulkUpload> getById(@PathVariable Integer id) {
		ProductBulkUpload job = service.getJobById(id);
		return job == null ? ResponseEntity.notFound().build() : ResponseEntity.ok(job);
	}

	@GetMapping("/{id}/errors")
	public ResponseEntity<List<ProductImportError>> getJobErrors(@PathVariable Integer id) {
		return ResponseEntity.ok(service.getJobErrors(id));
	}

	@GetMapping("/template/excel")
	public ResponseEntity<Map<String, Object>> getExcelTemplate() {
		Map<String, Object> template = new HashMap<>();
		template.put("headers",
				new String[] { "product_name", "product_code", "category_name", "sub_category_name",
						"sub_sub_category_name", "brand_id", "product_type", "item_classification", "status", "description", "unit_of_measure",
						"hsn_code", "gst_rate", "sku", "mrp", "sale_price", "color", "size", "material", "warehouse_id",
						"reorder_level", "currency" });
		template.put("sample_row",
				new Object[] { "Nike Air Max", "NK-1001", "Fashion", "Footwear", "Sports Shoes", "", "Stock Item", "Finished Good",
						"Active", "Premium running shoes", "Pair", "6402991000", "18", "NK-1001-BK-8", "4999", "3999",
						"Black", "UK 8", "Mesh", "1", "10", "INR" });
		template.put("note", "Extra columns beyond these will be auto-detected as dynamic attributes by AI");
		return ResponseEntity.ok(template);
	}

	@PostMapping(value = "/ai/upload", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
	public ResponseEntity<?> aiUpload(@RequestParam("file") MultipartFile file,
			@RequestParam(value = "fileType", required = false) String fileType) {
		try {
			if (fileType == null || fileType.isBlank()) {
				String name = file.getOriginalFilename();
				if (name != null) {
					if (name.endsWith(".xlsx") || name.endsWith(".xls"))
						fileType = "EXCEL";
					else if (name.endsWith(".csv"))
						fileType = "CSV";
					else if (name.endsWith(".json"))
						fileType = "JSON";
					else if (name.endsWith(".docx"))
						fileType = "WORD";
					else
						fileType = "EXCEL";
				} else {
					fileType = "EXCEL";
				}
			}
			ProductAiParseJob job = service.processAiUpload(file, fileType);
			return ResponseEntity.ok(job);
		} catch (Exception e) {
			Map<String, Object> error = new HashMap<>();
			error.put("error", e.getMessage());
			error.put("status", "FAILED");
			return ResponseEntity.status(500).body(error);
		}
	}

	@GetMapping("/ai/jobs")
	public ResponseEntity<List<ProductAiParseJob>> getAllAiJobs() {
		return ResponseEntity.ok(service.getAllAiJobs());
	}

	@GetMapping("/ai/jobs/{id}")
	public ResponseEntity<ProductAiParseJob> getAiJobById(@PathVariable Integer id) {
		ProductAiParseJob job = service.getAiJobById(id);
		return job == null ? ResponseEntity.notFound().build() : ResponseEntity.ok(job);
	}

	@GetMapping("/ai/schema/{categoryKey}")
	public ResponseEntity<ProductSchemaDefinition> getSchema(@PathVariable String categoryKey) {
		Long accountId = appUserService.getLoggedInUserAccountId();
		ProductSchemaDefinition schema = aiEngine.getSchemaForCategory(categoryKey, accountId);
		return schema == null ? ResponseEntity.notFound().build() : ResponseEntity.ok(schema);
	}

	@GetMapping("/ai/schemas")
	public ResponseEntity<List<ProductSchemaDefinition>> getAllSchemas() {
		Long accountId = appUserService.getLoggedInUserAccountId();
		return ResponseEntity.ok(aiEngine.getAllSchemas(accountId));
	}

	@GetMapping("/ai/product/{productId}/attributes")
	public ResponseEntity<Map<String, Object>> getProductAttributes(@PathVariable Integer productId) {
		return ResponseEntity.ok(aiEngine.getProductAttributeMap(productId));
	}

	@GetMapping("/ai/product/{productId}/enrichment")
	public ResponseEntity<?> getProductEnrichment(@PathVariable Integer productId) {
		try {
			Long accountId = appUserService.getLoggedInUserAccountId();
			ProductEnrichmentDTO dto = aiEngine.getEnrichmentDTO(productId, accountId);
			return dto == null ? ResponseEntity.notFound().build() : ResponseEntity.ok(dto);
		} catch (Exception e) {
			return ResponseEntity.status(500).body(Map.of("error", e.getMessage()));
		}
	}

	@PostMapping("/ai/product/{productId}/enrich")
	public ResponseEntity<?> enrichProduct(@PathVariable Integer productId) {
		try {
			Long accountId = appUserService.getLoggedInUserAccountId();
			com.codewithhimanshu.demo.Entity.ProductMaster product = productRepository.findById(productId).orElse(null);
			if (product == null)
				return ResponseEntity.notFound().build();
			ProductAiEnrichment enrichment = aiEngine.enrichProduct(product, accountId);
			return ResponseEntity.ok(enrichment);
		} catch (Exception e) {
			return ResponseEntity.status(500).body(Map.of("error", e.getMessage()));
		}
	}

	@PostMapping("/ai/detect-schema")
	public ResponseEntity<?> detectSchema(@RequestBody Map<String, Object> body) {
		try {
			Long accountId = appUserService.getLoggedInUserAccountId();
			@SuppressWarnings("unchecked")
			List<String> headers = (List<String>) body.getOrDefault("headers", List.of());
			@SuppressWarnings("unchecked")
			List<Map<String, String>> samples = (List<Map<String, String>>) body.getOrDefault("samples", List.of());
			AiParseResultDTO.SchemaPreviewDTO schema = aiEngine.detectSchemaFromHeaders(headers, samples, accountId);
			return ResponseEntity.ok(schema);
		} catch (Exception e) {
			return ResponseEntity.status(500).body(Map.of("error", e.getMessage()));
		}
	}
}