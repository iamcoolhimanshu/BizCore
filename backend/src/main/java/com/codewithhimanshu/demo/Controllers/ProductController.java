package com.codewithhimanshu.demo.Controllers;

import java.io.File;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import com.codewithhimanshu.config.FileUploadProperties;
import com.codewithhimanshu.demo.Entity.Product;
import com.codewithhimanshu.demo.Services.ProductService;

@RestController
@RequestMapping("/Product")
@CrossOrigin("*")
public class ProductController {

	@Autowired
	private ProductService Service;

	@Autowired
	private FileUploadProperties fileUploadProperties;

	private static final String RELATIVE_DIR = "/uploads/products";

	@PostMapping("")
	public Product Savedata(@RequestBody Product data) {
		data.setProduct_image(null);
		data.setProductImage(null);
		return Service.Savedata(data);
	}

	@GetMapping("")
	public List<Product> getdetails() {
		return Service.getdetails();
	}

	@GetMapping("/{id}")
	public Product getdetailsbyId(@PathVariable Integer id) {
		return Service.getdetailsbyId(id);
	}

	@PutMapping("/{id}")
	public Product update(@RequestBody Product data, @PathVariable Integer id) {
		return Service.update(data, id);
	}

	@DeleteMapping("/{id}")
	public ResponseEntity<Map<String, String>> delete_by_id(@PathVariable Integer id) {
		Product product = Service.getdetailsbyId(id);
		if (product != null) {
			deleteImageFile(product.getProduct_image());
			deleteImageFile(product.getProductImage());
		}
		Service.delete_by_id(id);
		Map<String, String> res = new HashMap<>();
		res.put("message", "Product deleted successfully");
		return ResponseEntity.ok(res);
	}

	@GetMapping("/byCategory/{categoryId}")
	public List<Product> getByCategory(@PathVariable Integer categoryId) {
		return Service.getByCategory(categoryId);
	}

	@GetMapping("/bySubCategory/{subCategoryId}")
	public List<Product> getBySubCategory(@PathVariable Integer subCategoryId) {
		return Service.getBySubCategory(subCategoryId);
	}

	@GetMapping("/byBrand/{brandId}")
	public List<Product> getByBrand(@PathVariable Integer brandId) {
		return Service.getByBrand(brandId);
	}
	
	@GetMapping("/status/{status}")
	public List<Product> getByImStatus(@PathVariable String status) {
		return Service.getByImStatus(status);
	}

	@GetMapping("/subCategory/{subCategory}")
	public List<Product> getBySubCategoryName(@PathVariable String subCategory) {
		return Service.getBySubCategoryName(subCategory);
	}

	@PostMapping("/item")
	public Product createItemMasterStyle(@RequestBody Product data) {
		return Service.createItemMasterStyle(data);
	}

	@PatchMapping("/{id}/toggle-status")
	public Product toggleImStatus(@PathVariable Integer id) {
		return Service.toggleImStatus(id);
	}

	@PostMapping(value = "/{id}/image", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
	public ResponseEntity<Map<String, String>> uploadImage(@PathVariable Integer id,
			@RequestParam("image") MultipartFile file) {

		Map<String, String> response = new HashMap<>();

		if (file.isEmpty()) {
			response.put("error", "File is empty");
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

		try {
			String uploadDir = fileUploadProperties.getProductsPath();
			File dir = new File(uploadDir);
			if (!dir.exists())
				dir.mkdirs();

			Product existing = Service.getdetailsbyId(id);
			if (existing != null) {
				deleteImageFile(existing.getProduct_image());
				deleteImageFile(existing.getProductImage());
			}

			String original = file.getOriginalFilename();
			String ext = (original != null && original.contains("."))
					? original.substring(original.lastIndexOf(".")).toLowerCase()
					: ".jpg";
			String fileName = "product_" + id + "_" + UUID.randomUUID().toString().substring(0, 8) + ext;

			Path filePath = Paths.get(uploadDir, fileName);
			Files.write(filePath, file.getBytes());

			String relativePath = RELATIVE_DIR + "/" + fileName;
			Service.updateImage(id, relativePath);

			response.put("message", "Image uploaded successfully");
			response.put("image_url", relativePath);
			response.put("product_id", id.toString());
			return ResponseEntity.ok(response);

		} catch (IOException e) {
			response.put("error", "Failed to upload image: " + e.getMessage());
			return ResponseEntity.status(500).body(response);
		}
	}

	@GetMapping("/{id}/image")
	public ResponseEntity<Map<String, String>> getImage(@PathVariable Integer id) {
		Product product = Service.getdetailsbyId(id);
		if (product == null)
			return ResponseEntity.notFound().build();

		String imageUrl = product.getProductImage() != null ? product.getProductImage() : product.getProduct_image();
		if (imageUrl == null)
			return ResponseEntity.notFound().build();

		Map<String, String> response = new HashMap<>();
		response.put("image_url", imageUrl);
		return ResponseEntity.ok(response);
	}

	private void deleteImageFile(String imagePath) {
		if (imagePath == null)
			return;
		try {
			Path p = Paths.get(fileUploadProperties.getProductsPath() + new File(imagePath).getName());
			Files.deleteIfExists(p);
		} catch (IOException ignored) {
		}
	}
}