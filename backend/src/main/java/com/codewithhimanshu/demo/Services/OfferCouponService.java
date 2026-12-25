package com.codewithhimanshu.demo.Services;

import com.codewithhimanshu.demo.Entity.CouponAuditLog;
import com.codewithhimanshu.demo.Entity.OfferCoupon;
import com.codewithhimanshu.demo.Repository.CouponAuditLogRepository;
import com.codewithhimanshu.demo.Repository.OfferCouponRepository;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.time.LocalDate;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Service
public class OfferCouponService {

	private static final SecureRandom SECURE_RANDOM = new SecureRandom();
	private static final String CODE_ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
	private static final int DEFAULT_CODE_LEN = 10;

	@Autowired
	private OfferCouponRepository repository;
	@Autowired
	private CouponAuditLogRepository auditRepository;
	@Autowired
	private AppUserServiceImpl appUserService;

	private Long currentUserId() {
		try {
			return appUserService.getLoggedInUserId();
		} catch (Exception e) {
			return null;
		}
	}

	public String generateSecureCode(int length) {
		if (length < 4)
			length = DEFAULT_CODE_LEN;
		if (length > 32)
			length = 32;

		for (int attempt = 0; attempt < 10; attempt++) {
			StringBuilder sb = new StringBuilder(length);
			for (int i = 0; i < length; i++) {
				sb.append(CODE_ALPHABET.charAt(SECURE_RANDOM.nextInt(CODE_ALPHABET.length())));
			}
			String candidate = sb.toString();
			if (!repository.existsByCode(candidate)) {
				return candidate;
			}
		}

		throw new RuntimeException("Failed to generate a unique coupon code. Please try again.");
	}

	@Transactional
	public OfferCoupon savedata(OfferCoupon data) {
		Long accountId = appUserService.getLoggedInUserAccountId();
		Long userId = appUserService.getLoggedInUserId();
		String userName = appUserService.getLoggedInUserEmail();

		if (accountId != null)
			data.setAccountId(accountId);
		data.setCreatedBy(currentUserId());
		data.setUpdatedBy(currentUserId());

		// Defaults
		if (data.getIssued_count() == null)
			data.setIssued_count(0);
		if (data.getRedeemed_count() == null)
			data.setRedeemed_count(0);
		if (data.getStatus() == null)
			data.setStatus("Active");
		if (data.getStackable() == null)
			data.setStackable("No");
		if (data.getCoupon_type() == null)
			data.setCoupon_type("Random");
		if (data.getApplicability() == null)
			data.setApplicability("Order Value");
		if (data.getDisplay_product_images() == null)
			data.setDisplay_product_images("Auto");
		if (data.getQualifying_criteria() == null)
			data.setQualifying_criteria("Territory");
		if (data.getApplicable_on() == null)
			data.setApplicable_on("Order Total");

		// ── PRD §3.2 — server-side date validation ───────────────
		validateDates(data.getValid_from(), data.getValid_to());

		// ── PRD §3.1.1 — CSPRNG for Random coupons ───────────────
		if ("Random".equalsIgnoreCase(data.getCoupon_type())) {
			data.setCoupon_code(generateSecureCode(DEFAULT_CODE_LEN));
		} else {
			// PRD §3.1.2 — normalise manual code
			if (data.getCoupon_code() == null || data.getCoupon_code().isBlank())
				throw new IllegalArgumentException("Coupon code is required for Manual type.");
			data.setCoupon_code(data.getCoupon_code().trim().toUpperCase());
			// Uniqueness (double-check server-side even though UI checks on blur)
			if (repository.existsByCode(data.getCoupon_code()))
				throw new IllegalArgumentException("Coupon code '" + data.getCoupon_code() + "' is already in use.");
		}

		OfferCoupon saved = repository.save(data);

		// ── PRD §9 NFR — Audit: CREATE ───────────────────────────
		writeAudit(saved.getId(), "CREATE",
				"Offer '" + saved.getOffer_name() + "' created with code " + saved.getCoupon_code(), userId, userName,
				accountId);

		return saved;
	}

	public List<OfferCoupon> getAll() {
		Long accountId = appUserService.getLoggedInUserAccountId();
		return accountId == null ? repository.findAll() : repository.findByAccountId(accountId);
	}

	public OfferCoupon getById(Integer id) {
		return repository.findById(id).orElse(null);
	}

	@Transactional
	public OfferCoupon update(OfferCoupon data, Integer id) {
		Long userId = appUserService.getLoggedInUserId();
		String userName = appUserService.getLoggedInUserEmail();
		Long accountId = appUserService.getLoggedInUserAccountId();

		OfferCoupon old = repository.findById(id).orElseThrow(() -> new RuntimeException("Coupon not found: " + id));

		// Detect activate / deactivate for targeted audit action
		String auditAction = "UPDATE";
		String auditDescription = "Offer updated";

		if (data.getStatus() != null && !data.getStatus().equals(old.getStatus())) {
			if ("Active".equalsIgnoreCase(data.getStatus()))
				auditAction = "ACTIVATE";
			if ("Paused".equalsIgnoreCase(data.getStatus()) || "Expired".equalsIgnoreCase(data.getStatus()))
				auditAction = "DEACTIVATE";
			auditDescription = "Status changed from " + old.getStatus() + " to " + data.getStatus();
		}

		// Apply fields
		if (data.getOffer_name() != null)
			old.setOffer_name(data.getOffer_name());
		if (data.getOffer_type() != null)
			old.setOffer_type(data.getOffer_type());
		if (data.getDiscount_value() != null)
			old.setDiscount_value(data.getDiscount_value());
		if (data.getChannels() != null)
			old.setChannels(data.getChannels());
		if (data.getStatus() != null)
			old.setStatus(data.getStatus());
		if (data.getEligibility() != null)
			old.setEligibility(data.getEligibility());
		if (data.getStackable() != null)
			old.setStackable(data.getStackable());
		if (data.getIssued_count() != null)
			old.setIssued_count(data.getIssued_count());
		if (data.getRedeemed_count() != null)
			old.setRedeemed_count(data.getRedeemed_count());
		if (data.getMin_spend() != null)
			old.setMin_spend(data.getMin_spend());
		if (data.getMax_uses() != null)
			old.setMax_uses(data.getMax_uses());
		if (data.getSegment_target() != null)
			old.setSegment_target(data.getSegment_target());
		if (data.getCoupon_type() != null)
			old.setCoupon_type(data.getCoupon_type());
		if (data.getApplicability() != null)
			old.setApplicability(data.getApplicability());
		if (data.getDisplay_product_images() != null)
			old.setDisplay_product_images(data.getDisplay_product_images());
		if (data.getSpecific_products() != null)
			old.setSpecific_products(data.getSpecific_products());
		if (data.getQualifying_criteria() != null)
			old.setQualifying_criteria(data.getQualifying_criteria());
		if (data.getQualifying_value() != null)
			old.setQualifying_value(data.getQualifying_value());
		if (data.getApplicable_on() != null)
			old.setApplicable_on(data.getApplicable_on());

		// ── PRD §3.1.2 — manual code update (normalise + uniqueness) ──
		if (data.getCoupon_code() != null) {
			String newCode = data.getCoupon_code().trim().toUpperCase();
			if (!newCode.equals(old.getCoupon_code())) {
				if (repository.existsByCodeExcludingId(newCode, id))
					throw new IllegalArgumentException("Coupon code '" + newCode + "' is already in use.");
			}
			old.setCoupon_code(newCode);
		}

		// ── PRD §3.2 — server-side date validation on update ──────
		String fromDate = data.getValid_from() != null ? data.getValid_from() : old.getValid_from();
		String toDate = data.getValid_to() != null ? data.getValid_to() : old.getValid_to();
		validateDates(fromDate, toDate);
		if (data.getValid_from() != null)
			old.setValid_from(data.getValid_from());
		if (data.getValid_to() != null)
			old.setValid_to(data.getValid_to());
		old.setUpdatedBy(currentUserId());

		OfferCoupon saved = repository.save(old);

		// ── PRD §9 NFR — Audit ────────────────────────────────────
		writeAudit(saved.getId(), auditAction, auditDescription, userId, userName, accountId);

		return saved;
	}

	@Transactional
	public void deleteById(Integer id) {
		Long userId = appUserService.getLoggedInUserId();
		String userName = appUserService.getLoggedInUserEmail();
		Long accountId = appUserService.getLoggedInUserAccountId();

		OfferCoupon c = repository.findById(id).orElse(null);
		repository.deleteById(id);

		writeAudit(id, "DELETE", c != null ? "Offer '" + c.getOffer_name() + "' deleted" : "Offer deleted", userId,
				userName, accountId);
	}

	public boolean isCodeTaken(String code, Integer excludeId) {
		String normalised = code.trim().toUpperCase();
		if (excludeId != null && excludeId > 0)
			return repository.existsByCodeExcludingId(normalised, excludeId);
		return repository.existsByCode(normalised);
	}

	public Map<String, Object> validate(String couponCode) {
		Long accountId = appUserService.getLoggedInUserAccountId();

		Optional<OfferCoupon> opt = (accountId != null)
				? repository.findByCoupon_codeAndAccountId(couponCode, accountId)
				: repository.findByCoupon_code(couponCode);

		if (opt.isEmpty())
			throw new RuntimeException("Invalid coupon code.");

		OfferCoupon c = opt.get();

		// S20 — deactivated always rejected
		if (!"Active".equalsIgnoreCase(c.getStatus()))
			throw new RuntimeException("Coupon is " + c.getStatus().toLowerCase() + " and cannot be used.");

		LocalDate today = LocalDate.now();

		// S02 — not yet started
		if (c.getValid_from() != null && !c.getValid_from().isBlank()) {
			try {
				if (today.isBefore(LocalDate.parse(c.getValid_from())))
					throw new RuntimeException("This coupon is not yet active. Starts on " + c.getValid_from() + ".");
			} catch (java.time.format.DateTimeParseException ignored) {
			}
		}

		// S03 — expired (S05: today.isAfter(to) = end date IS inclusive)
		if (c.getValid_to() != null && !c.getValid_to().isBlank()) {
			try {
				if (today.isAfter(LocalDate.parse(c.getValid_to())))
					throw new RuntimeException("This coupon has expired.");
			} catch (java.time.format.DateTimeParseException ignored) {
			}
		}

		// S16 / S17 — usage limits
		if (c.getMax_uses() != null && !c.getMax_uses().isBlank()) {
			try {
				int maxUses = Integer.parseInt(c.getMax_uses());
				int used = c.getRedeemed_count() == null ? 0 : c.getRedeemed_count();
				if (used >= maxUses)
					throw new RuntimeException("This coupon has reached its maximum usage limit.");
			} catch (NumberFormatException ignored) {
			}
		}

		Map<String, Object> response = new LinkedHashMap<>();
		response.put("id", c.getId());
		response.put("offer_name", c.getOffer_name());
		response.put("offer_type", c.getOffer_type());
		response.put("coupon_code", c.getCoupon_code());
		response.put("coupon_type", c.getCoupon_type());
		response.put("discount_value", c.getDiscount_value());
		response.put("valid_from", c.getValid_from());
		response.put("valid_to", c.getValid_to());
		response.put("eligibility", c.getEligibility());
		response.put("stackable", c.getStackable());
		response.put("channels", c.getChannels());
		response.put("issued_count", c.getIssued_count());
		response.put("redeemed_count", c.getRedeemed_count());
		response.put("applicability", c.getApplicability());
		response.put("display_product_images", c.getDisplay_product_images());
		response.put("specific_products", c.getSpecific_products());
		response.put("qualifying_criteria", c.getQualifying_criteria());
		response.put("qualifying_value", c.getQualifying_value());
		response.put("applicable_on", c.getApplicable_on());
		response.put("message", "Coupon is active and ready to use");
		return response;
	}

	@Transactional
	public OfferCoupon redeem(Integer id) {
		Long userId = appUserService.getLoggedInUserId();
		String userName = appUserService.getLoggedInUserEmail();
		Long accountId = appUserService.getLoggedInUserAccountId();

		// Verify coupon exists first (gives a clean 404-style message)
		OfferCoupon c = repository.findById(id).orElseThrow(() -> new RuntimeException("Coupon not found."));

		// Quick pre-check before attempting the atomic update (avoids unnecessary SQL)
		if (!"Active".equalsIgnoreCase(c.getStatus()))
			throw new RuntimeException("Coupon is no longer active.");

		// ── S19 — atomic increment ────────────────────────────────
		int rowsAffected = repository.atomicRedeem(id);

		if (rowsAffected == 0) {
			// Either status changed between our read and the UPDATE,
			// or the max_uses limit was hit by a concurrent request.
			throw new RuntimeException(
					"Coupon could not be redeemed. It may have already reached its usage limit or been deactivated.");
		}

		// Re-fetch to return accurate state after the atomic update
		OfferCoupon updated = repository.findById(id)
				.orElseThrow(() -> new RuntimeException("Coupon not found after redeem."));

		// ── PRD §9 NFR — Audit: REDEEM ────────────────────────────
		writeAudit(id, "REDEEM", "Coupon redeemed. Count now: " + updated.getRedeemed_count(), userId, userName,
				accountId);

		updated.setUpdatedBy(currentUserId());
		repository.save(updated);

		return updated;
	}

	public boolean isStackable(Integer couponId) {
		OfferCoupon c = repository.findById(couponId).orElse(null);
		if (c == null)
			return false;
		return "Yes".equalsIgnoreCase(c.getStackable());
	}

	public List<CouponAuditLog> getAuditLog(Integer couponId) {
		return auditRepository.findByCouponIdOrderByCreatedAtDesc(couponId);
	}

	private void validateDates(String from, String to) {
		if (from == null || from.isBlank())
			throw new IllegalArgumentException("Start date is required.");
		if (to == null || to.isBlank())
			throw new IllegalArgumentException("End date is required.");
		try {
			LocalDate startDate = LocalDate.parse(from);
			LocalDate endDate = LocalDate.parse(to);
			if (endDate.isBefore(startDate))
				throw new IllegalArgumentException("End date must be on or after the start date.");
		} catch (java.time.format.DateTimeParseException e) {
			throw new IllegalArgumentException("Invalid date format. Use YYYY-MM-DD.");
		}
	}

	private void writeAudit(Integer couponId, String action, String description, Long userId, String userName,
			Long accountId) {
		try {
			CouponAuditLog log = new CouponAuditLog();
			log.setCouponId(couponId);
			log.setAction(action);
			log.setDescription(description);
			log.setActorUserId(userId);
			log.setActorName(userName);
			log.setAccountId(accountId);
			auditRepository.save(log);
		} catch (Exception ignored) {

		}
	}
}