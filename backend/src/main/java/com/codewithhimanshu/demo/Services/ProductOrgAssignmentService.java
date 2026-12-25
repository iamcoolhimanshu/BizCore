package com.codewithhimanshu.demo.Services;

import com.codewithhimanshu.demo.Entity.Product;
import com.codewithhimanshu.demo.Entity.ProductOrgAssignment;
import com.codewithhimanshu.demo.Repository.ProductOrgAssignmentRepository;
import com.codewithhimanshu.demo.Repository.ProductRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;

@Service
public class ProductOrgAssignmentService {

	@Autowired
	private ProductOrgAssignmentRepository repo;

	@Autowired
	private ProductRepository productRepo;

	public List<ProductOrgAssignment> getAssignmentsForUi(Integer productId) {
		List<ProductOrgAssignment> result = new ArrayList<>();

		Product product = productRepo.findById(productId).orElse(null);
		if (product != null && product.getAccountId() != null) {
			ProductOrgAssignment home = new ProductOrgAssignment();
			home.setProductId(productId);
			home.setOrgId(product.getAccountId());
			home.setOrgName(null);
			home.setIsHomeOrg(true);
			result.add(home);
		}

		result.addAll(repo.findByProductId(productId));
		return result;
	}

	public ProductOrgAssignment assign(Integer productId, Long orgId, String orgName, String assignedBy) {
		Product product = productRepo.findById(productId)
				.orElseThrow(() -> new RuntimeException("Product not found: " + productId));

		if (product.getAccountId() != null && product.getAccountId().equals(orgId)) {
			throw new RuntimeException("This org is already the product's home org.");
		}
		if (repo.existsByProductIdAndOrgId(productId, orgId)) {
			throw new RuntimeException("Product is already assigned to this org.");
		}

		ProductOrgAssignment row = new ProductOrgAssignment();
		row.setProductId(productId);
		row.setOrgId(orgId);
		row.setOrgName(orgName);
		row.setIsHomeOrg(false);
		row.setAssignedBy(assignedBy);
		row.setAccountId(product.getAccountId());
		return repo.save(row);
	}

	@org.springframework.transaction.annotation.Transactional
	public void unassign(Integer productId, Long orgId) {
		repo.deleteByProductIdAndOrgId(productId, orgId);
	}

	public Set<Long> getAssignedOrgIds(Integer productId) {
		Set<Long> ids = new HashSet<>();
		Product product = productRepo.findById(productId).orElse(null);
		if (product != null && product.getAccountId() != null) {
			ids.add(product.getAccountId());
		}
		for (ProductOrgAssignment row : repo.findByProductId(productId)) {
			ids.add(row.getOrgId());
		}
		return ids;
	}

	public boolean isAssignedToOrg(Integer productId, Long orgId) {
		return getAssignedOrgIds(productId).contains(orgId);
	}

	/**
	 * Products assigned to (or home-owned by) BOTH orgs — used to populate the
	 * Inter Org Transfer line-item product dropdown so a user can only pick
	 * items that actually exist in both the source and destination org.
	 */
	public List<Product> getProductsCommonToOrgs(Long orgAId, Long orgBId) {
		List<Product> result = new ArrayList<>();
		if (orgAId == null || orgBId == null) return result;

		List<Product> homeA = productRepo.findByAccountId(orgAId);
		List<Product> homeB = productRepo.findByAccountId(orgBId);

		Set<Integer> orgAProductIds = new HashSet<>();
		Set<Integer> orgBProductIds = new HashSet<>();
		homeA.forEach(p -> orgAProductIds.add(p.getId()));
		homeB.forEach(p -> orgBProductIds.add(p.getId()));

		for (ProductOrgAssignment row : repo.findByOrgId(orgAId)) {
			orgAProductIds.add(row.getProductId());
		}
		for (ProductOrgAssignment row : repo.findByOrgId(orgBId)) {
			orgBProductIds.add(row.getProductId());
		}

		Set<Integer> commonIds = new HashSet<>(orgAProductIds);
		commonIds.retainAll(orgBProductIds);
		if (commonIds.isEmpty()) return result;

		Map<Integer, Product> byId = new HashMap<>();
		homeA.forEach(p -> byId.put(p.getId(), p));
		homeB.forEach(p -> byId.put(p.getId(), p));
		for (Integer pid : commonIds) {
			if (!byId.containsKey(pid)) {
				productRepo.findById(pid).ifPresent(p -> byId.put(pid, p));
			}
		}

		for (Integer pid : commonIds) {
			Product p = byId.get(pid);
			if (p != null) result.add(p);
		}
		return result;
	}
}