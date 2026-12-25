package com.codewithhimanshu.demo.Controllers;

import com.codewithhimanshu.demo.Entity.Product;
import com.codewithhimanshu.demo.Services.ProductOrgAssignmentService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * Powers the Inter Org Transfer "Product / SKU" line-item dropdown, which
 * must only offer items that exist in BOTH the selected source org and
 * destination org (home-owned or explicitly assigned via ProductOrgAssignment).
 *
 * Kept as its own controller (rather than folding into
 * ProductOrgAssignmentController, whose base path is scoped to a single
 * {productId}) to avoid an ambiguous/awkward path mapping.
 */
@RestController
@RequestMapping("/api/products")
@CrossOrigin("*")
public class ProductCommonOrgController {

	@Autowired
	private ProductOrgAssignmentService service;

	@GetMapping("/common-to-orgs")
	public List<Product> commonToOrgs(@RequestParam Long sourceOrgId, @RequestParam Long destOrgId) {
		return service.getProductsCommonToOrgs(sourceOrgId, destOrgId);
	}
}
