package com.codewithhimanshu.customer.controller;

import com.codewithhimanshu.customer.entity.Customer;
import com.codewithhimanshu.customer.service.CustomerService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Collections;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/customers")
@CrossOrigin("*")
public class CustomerController {

    @Autowired
    private CustomerService customerService;

    @GetMapping
    public ResponseEntity<?> getCustomers(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String type,
            @RequestParam(required = false) String source,
            @RequestParam(required = false) String owner,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "id") String sortBy,
            @RequestParam(defaultValue = "desc") String sortDir) {

        Sort sort = sortDir.equalsIgnoreCase("asc") ? Sort.by(sortBy).ascending() : Sort.by(sortBy).descending();
        Pageable pageable = PageRequest.of(page, size, sort);

        Page<Customer> result = customerService.getAllCustomers(search, status, type, source, owner, pageable);

        Map<String, Object> response = new HashMap<>();
        response.put("content", result.getContent());
        response.put("currentPage", result.getNumber());
        response.put("totalItems", result.getTotalElements());
        response.put("totalPages", result.getTotalPages());
        return ResponseEntity.ok(response);
    }

    @GetMapping("/all")
    public ResponseEntity<List<Customer>> getAllCustomersList() {
        return ResponseEntity.ok(customerService.getAllCustomersList());
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getCustomerById(@PathVariable Long id) {
        try {
            Customer customer = customerService.getCustomerById(id);
            return ResponseEntity.ok(customer);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Collections.singletonMap("error", e.getMessage()));
        }
    }

    @PostMapping
    public ResponseEntity<?> createCustomer(@RequestBody Customer customer) {
        try {
            Customer created = customerService.createCustomer(customer);
            return ResponseEntity.status(HttpStatus.CREATED).body(created);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Collections.singletonMap("error", e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Collections.singletonMap("error", "Failed to create customer: " + e.getMessage()));
        }
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updateCustomer(@PathVariable Long id, @RequestBody Customer customer) {
        try {
            Customer updated = customerService.updateCustomer(id, customer);
            return ResponseEntity.ok(updated);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Collections.singletonMap("error", e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Collections.singletonMap("error", "Failed to update customer: " + e.getMessage()));
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteCustomer(@PathVariable Long id) {
        try {
            customerService.deleteCustomer(id);
            return ResponseEntity.ok(Collections.singletonMap("message", "Customer deleted successfully"));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Collections.singletonMap("error", e.getMessage()));
        }
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<?> updateStatus(@PathVariable Long id, @RequestBody Map<String, String> body) {
        try {
            String status = body != null && body.containsKey("status") ? body.get("status") : "Active";
            Customer updated = customerService.updateStatus(id, status);
            return ResponseEntity.ok(updated);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Collections.singletonMap("error", e.getMessage()));
        }
    }

    @GetMapping("/stats")
    public ResponseEntity<Map<String, Object>> getCustomerStats() {
        return ResponseEntity.ok(customerService.getCustomerStats());
    }

    @GetMapping("/{id}/related-summary")
    public ResponseEntity<?> getRelatedSummary(@PathVariable Long id) {
        return ResponseEntity.ok(customerService.getCustomerRelatedSummary(id));
    }

    @GetMapping("/{id}/deals")
    public ResponseEntity<List<Map<String, Object>>> getDeals(@PathVariable Long id) {
        return ResponseEntity.ok(customerService.getCustomerDeals(id));
    }

    @GetMapping("/{id}/orders")
    public ResponseEntity<List<Map<String, Object>>> getOrders(@PathVariable Long id) {
        return ResponseEntity.ok(customerService.getCustomerSalesOrders(id));
    }

    @GetMapping("/{id}/invoices")
    public ResponseEntity<List<Map<String, Object>>> getInvoices(@PathVariable Long id) {
        return ResponseEntity.ok(customerService.getCustomerInvoices(id));
    }

    @GetMapping("/{id}/payments")
    public ResponseEntity<List<Map<String, Object>>> getPayments(@PathVariable Long id) {
        return ResponseEntity.ok(customerService.getCustomerPayments(id));
    }

    @GetMapping("/{id}/activities")
    public ResponseEntity<List<Map<String, Object>>> getActivities(@PathVariable Long id) {
        return ResponseEntity.ok(customerService.getCustomerActivities(id));
    }

    @PutMapping("/{id}/credit-limit")
    public ResponseEntity<?> updateCreditLimit(
            @PathVariable Long id,
            @RequestParam(required = false) java.math.BigDecimal creditLimit,
            @RequestParam(required = false) String riskCategory,
            @RequestBody(required = false) Map<String, Object> body) {
        try {
            java.math.BigDecimal effectiveLimit = creditLimit;
            String effectiveRisk = riskCategory;
            if (body != null) {
                if (body.containsKey("creditLimit") && body.get("creditLimit") != null && !String.valueOf(body.get("creditLimit")).isBlank()) {
                    effectiveLimit = new java.math.BigDecimal(String.valueOf(body.get("creditLimit")));
                }
                if (body.containsKey("riskCategory") && body.get("riskCategory") != null) {
                    effectiveRisk = String.valueOf(body.get("riskCategory"));
                }
            }
            Customer updated = customerService.updateCreditLimit(id, effectiveLimit, effectiveRisk);
            return ResponseEntity.ok(updated);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Collections.singletonMap("error", e.getMessage()));
        }
    }

    @PutMapping("/{id}/credit-hold")
    public ResponseEntity<?> toggleCreditHold(
            @PathVariable Long id,
            @RequestParam(required = false) Boolean hold,
            @RequestParam(required = false) String reason,
            @RequestBody(required = false) Map<String, Object> body) {
        try {
            boolean effectiveHold = hold != null && hold;
            String effectiveReason = reason;
            if (body != null) {
                if (body.containsKey("hold") && body.get("hold") != null) {
                    effectiveHold = Boolean.parseBoolean(String.valueOf(body.get("hold")));
                } else if (body.containsKey("creditHold") && body.get("creditHold") != null) {
                    effectiveHold = Boolean.parseBoolean(String.valueOf(body.get("creditHold")));
                }
                if (body.containsKey("reason") && body.get("reason") != null) {
                    effectiveReason = String.valueOf(body.get("reason"));
                } else if (body.containsKey("creditHoldReason") && body.get("creditHoldReason") != null) {
                    effectiveReason = String.valueOf(body.get("creditHoldReason"));
                }
            }
            Customer updated = customerService.toggleCreditHold(id, effectiveHold, effectiveReason);
            return ResponseEntity.ok(updated);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Collections.singletonMap("error", e.getMessage()));
        }
    }

    @Autowired
    private com.codewithhimanshu.config.FileUploadProperties fileUploadProperties;

    @PostMapping(value = "/{id}/photo", consumes = org.springframework.http.MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<?> uploadCustomerPhoto(
            @PathVariable Long id,
            @RequestParam("file") org.springframework.web.multipart.MultipartFile file) {
        try {
            Customer customer = customerService.getCustomerById(id);
            if (file == null || file.isEmpty()) {
                return ResponseEntity.badRequest().body(Collections.singletonMap("error", "No file uploaded"));
            }

            String contentType = file.getContentType();
            if (contentType == null || (!contentType.equalsIgnoreCase("image/jpeg") &&
                    !contentType.equalsIgnoreCase("image/png") &&
                    !contentType.equalsIgnoreCase("image/webp") &&
                    !contentType.equalsIgnoreCase("image/gif") &&
                    !contentType.equalsIgnoreCase("image/jpg"))) {
                return ResponseEntity.badRequest().body(Collections.singletonMap("error", "Invalid file format. Only JPEG, PNG, WEBP, and GIF images are allowed."));
            }

            String originalName = file.getOriginalFilename();
            String ext = "";
            if (originalName != null && originalName.lastIndexOf('.') != -1) {
                ext = originalName.substring(originalName.lastIndexOf('.')).toLowerCase();
            }
            if (!java.util.Arrays.asList(".jpg", ".jpeg", ".png", ".webp", ".gif").contains(ext)) {
                return ResponseEntity.badRequest().body(Collections.singletonMap("error", "Invalid file extension: " + ext));
            }

            if (file.getSize() > 10 * 1024 * 1024) {
                return ResponseEntity.badRequest().body(Collections.singletonMap("error", "File size exceeds 10MB limit"));
            }

            String dirPath = fileUploadProperties.getCustomerPhotosPath();
            java.io.File dir = new java.io.File(dirPath);
            if (!dir.exists()) dir.mkdirs();

            String fileName = "cust_" + id + "_" + System.currentTimeMillis() + ext;
            java.io.File dest = new java.io.File(dir, fileName);
            file.transferTo(dest);

            String photoUrl = "/uploads/customer-photos/" + fileName;
            customer.setPhotoUrl(photoUrl);
            Customer saved = customerService.updateCustomer(id, customer);

            Map<String, Object> resp = new HashMap<>();
            resp.put("message", "Photo uploaded successfully");
            resp.put("photoUrl", photoUrl);
            resp.put("customer", saved);
            return ResponseEntity.ok(resp);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Collections.singletonMap("error", "Upload failed: " + e.getMessage()));
        }
    }

    @DeleteMapping("/{id}/photo")
    public ResponseEntity<?> deleteCustomerPhoto(@PathVariable Long id) {
        try {
            Customer customer = customerService.getCustomerById(id);
            customer.setPhotoUrl(null);
            Customer saved = customerService.updateCustomer(id, customer);
            Map<String, Object> resp = new HashMap<>();
            resp.put("message", "Photo removed successfully");
            resp.put("customer", saved);
            return ResponseEntity.ok(resp);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Collections.singletonMap("error", "Delete photo failed: " + e.getMessage()));
        }
    }

    @PostMapping(value = "/upload-photo", consumes = org.springframework.http.MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<?> uploadPhotoDirect(@RequestParam("file") org.springframework.web.multipart.MultipartFile file) {
        try {
            if (file == null || file.isEmpty()) {
                return ResponseEntity.badRequest().body(Collections.singletonMap("error", "No file uploaded"));
            }
            String contentType = file.getContentType();
            if (contentType == null || (!contentType.equalsIgnoreCase("image/jpeg") &&
                    !contentType.equalsIgnoreCase("image/png") &&
                    !contentType.equalsIgnoreCase("image/webp") &&
                    !contentType.equalsIgnoreCase("image/gif") &&
                    !contentType.equalsIgnoreCase("image/jpg"))) {
                return ResponseEntity.badRequest().body(Collections.singletonMap("error", "Invalid file format. Only JPEG, PNG, WEBP, and GIF images are allowed."));
            }

            String originalName = file.getOriginalFilename();
            String ext = "";
            if (originalName != null && originalName.lastIndexOf('.') != -1) {
                ext = originalName.substring(originalName.lastIndexOf('.')).toLowerCase();
            }
            if (!java.util.Arrays.asList(".jpg", ".jpeg", ".png", ".webp", ".gif").contains(ext)) {
                return ResponseEntity.badRequest().body(Collections.singletonMap("error", "Invalid file extension: " + ext));
            }

            if (file.getSize() > 10 * 1024 * 1024) {
                return ResponseEntity.badRequest().body(Collections.singletonMap("error", "File size exceeds 10MB limit"));
            }

            String dirPath = fileUploadProperties.getCustomerPhotosPath();
            java.io.File dir = new java.io.File(dirPath);
            if (!dir.exists()) dir.mkdirs();

            String fileName = "cust_upload_" + System.currentTimeMillis() + ext;
            java.io.File dest = new java.io.File(dir, fileName);
            file.transferTo(dest);

            String photoUrl = "/uploads/customer-photos/" + fileName;
            Map<String, Object> resp = new HashMap<>();
            resp.put("photoUrl", photoUrl);
            resp.put("url", photoUrl);
            return ResponseEntity.ok(resp);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Collections.singletonMap("error", "Upload failed: " + e.getMessage()));
        }
    }
}
