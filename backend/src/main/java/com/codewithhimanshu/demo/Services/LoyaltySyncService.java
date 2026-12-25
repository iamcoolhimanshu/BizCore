package com.codewithhimanshu.demo.Services;

import com.codewithhimanshu.demo.Entity.Cart;
import com.codewithhimanshu.demo.Entity.Contact;
import com.codewithhimanshu.demo.Entity.LoyaltyProgram;
import com.codewithhimanshu.demo.Repository.CartRepository;
import com.codewithhimanshu.demo.Repository.ContactRepository;
import com.codewithhimanshu.demo.Repository.LoyaltyProgramRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;
import java.util.stream.Collectors;

@Service
public class LoyaltySyncService {

	@Autowired
	private CartRepository cartRepo;
	@Autowired
	private ContactRepository contactRepo;
	@Autowired
	private LoyaltyProgramRepository loyaltyRepo;

	@Transactional
	public SyncResult syncAll(Long accountId) {
		int created = 0, updated = 0, skipped = 0;

		// ── 1. Load tier RULES (rows where loyalty_id is null/blank) ──────────
		List<LoyaltyProgram> tierRules = loyaltyRepo.findAll().stream()
				.filter(r -> accountId == null || accountId.equals(r.getAccountId()))
				.filter(r -> r.getLoyalty_id() == null || r.getLoyalty_id().isBlank())
				.filter(r -> r.getTier_name() != null && !r.getTier_name().isBlank())
				.sorted(Comparator.comparingInt(r -> nullSafe(r.getSpend_min()))).collect(Collectors.toList());

		if (tierRules.isEmpty()) {
			return new SyncResult(0, 0, 0, "No tier rules configured. Add tier rules first.");
		}

		// ── 2. Load all converted carts → group by contact_id ─────────────────
		List<Cart> allCarts = cartRepo.findAll().stream()
				.filter(c -> accountId == null || accountId.equals(c.getAccountId()))
				.filter(c -> "Converted".equalsIgnoreCase(c.getStatus()))
				.filter(c -> c.getContact_id() != null && !c.getContact_id().isBlank()).collect(Collectors.toList());

		// contactId -> total lifetime spend
		Map<String, Double> spendByContact = new HashMap<>();
		for (Cart cart : allCarts) {
			spendByContact.merge(cart.getContact_id(), cart.getCart_value() != null ? cart.getCart_value() : 0.0,
					Double::sum);
		}

		if (spendByContact.isEmpty()) {
			return new SyncResult(0, 0, 0, "No converted carts found. Convert some carts first.");
		}

		// ── 3. Load existing ledger rows → index by contact_id ────────────────
		Map<String, LoyaltyProgram> existingLedger = loyaltyRepo.findAll().stream()
				.filter(r -> accountId == null || accountId.equals(r.getAccountId()))
				.filter(r -> r.getLoyalty_id() != null && !r.getLoyalty_id().isBlank())
				.filter(r -> r.getContact_id() != null && !r.getContact_id().isBlank())
				.collect(Collectors.toMap(LoyaltyProgram::getContact_id, r -> r, (a, b) -> a // keep first if duplicates
				));

		// ── 4. Process each contact that has spend ────────────────────────────
		for (Map.Entry<String, Double> entry : spendByContact.entrySet()) {
			String contactId = entry.getKey();
			double lifetimeSpend = entry.getValue();

			// Match tier
			LoyaltyProgram matchedTier = matchTier(tierRules, lifetimeSpend);
			if (matchedTier == null) {
				skipped++;
				continue;
			}

			// Calculate points
			int earnRate = nullSafe(matchedTier.getEarn_rate());
			int redeemRate = nullSafe(matchedTier.getRedeem_rate());
			int pointsEarned = (int) Math.floor(lifetimeSpend / 100.0) * earnRate;

			// Fetch contact for name
			Optional<Contact> contactOpt = contactRepo.findById(Integer.parseInt(contactId));
			String contactName = contactOpt
					.map(c -> ((c.getFirst_name() != null ? c.getFirst_name() : "") + " "
							+ (c.getLast_name() != null ? c.getLast_name() : "")).trim())
					.orElse("Contact " + contactId);

			LoyaltyProgram ledger = existingLedger.get(contactId);

			if (ledger != null) {
				// ── UPDATE existing row ────────────────────────────────────────
				int prevRedeemed = nullSafe(ledger.getPoints_redeemed());
				int newBalance = Math.max(0, pointsEarned - prevRedeemed);

				ledger.setCurrent_tier(matchedTier.getTier_name());
				ledger.setContact_name(contactName);
				ledger.setPoints_earned(pointsEarned);
				ledger.setPoints_balance(newBalance);
				// keep tier config fields in sync
				ledger.setTier_name(matchedTier.getTier_name());
				ledger.setSpend_min(matchedTier.getSpend_min());
				ledger.setSpend_max(matchedTier.getSpend_max());
				ledger.setEarn_rate(earnRate);
				ledger.setRedeem_rate(redeemRate);
				ledger.setExpiry_months(matchedTier.getExpiry_months());
				loyaltyRepo.save(ledger);
				updated++;
			} else {
				// ── CREATE new ledger row ──────────────────────────────────────
				LoyaltyProgram newLedger = new LoyaltyProgram();
				newLedger.setAccountId(accountId);
				newLedger.setContact_id(contactId);
				newLedger.setContact_name(contactName);
				newLedger.setLoyalty_id(generateLoyaltyId(contactId));
				newLedger.setCurrent_tier(matchedTier.getTier_name());
				newLedger.setTier_name(matchedTier.getTier_name());
				newLedger.setSpend_min(matchedTier.getSpend_min());
				newLedger.setSpend_max(matchedTier.getSpend_max());
				newLedger.setEarn_rate(earnRate);
				newLedger.setRedeem_rate(redeemRate);
				newLedger.setExpiry_months(matchedTier.getExpiry_months());
				newLedger.setPoints_earned(pointsEarned);
				newLedger.setPoints_balance(pointsEarned); // no redemptions yet
				newLedger.setPoints_redeemed(0);
				loyaltyRepo.save(newLedger);
				created++;
			}

			// ── 5. Update Contact.loyalty_tier + Contact.loyalty_id ───────────
			contactOpt.ifPresent(contact -> {
				contact.setLoyalty_tier(matchedTier.getTier_name());
				// Only set loyalty_id on contact if blank
				LoyaltyProgram ledgerRow = existingLedger.containsKey(contactId) ? existingLedger.get(contactId) : null;
				if (contact.getLoyalty_id() == null || contact.getLoyalty_id().isBlank()) {
					contact.setLoyalty_id(generateLoyaltyId(contactId));
				}
				contactRepo.save(contact);
			});
		}

		return new SyncResult(created, updated, skipped, "Sync completed successfully.");
	}

	/* ── Helpers ──────────────────────────────────────────────────────────── */

	/**
	 * Find the highest tier where spend_min <= lifetimeSpend. If spend_max is set,
	 * also check spend_max >= lifetimeSpend. Returns highest matching tier (tiers
	 * sorted ascending by spend_min).
	 */
	private LoyaltyProgram matchTier(List<LoyaltyProgram> rules, double spend) {
		LoyaltyProgram matched = null;
		for (LoyaltyProgram rule : rules) {
			int min = nullSafe(rule.getSpend_min());
			Integer max = rule.getSpend_max();
			if (spend >= min && (max == null || max == 0 || spend <= max)) {
				matched = rule; // keep overwriting — list is sorted asc, last match = highest tier
			}
		}
		return matched;
	}

	private String generateLoyaltyId(String contactId) {
		return String.format("LOY-%05d", Integer.parseInt(contactId));
	}

	private int nullSafe(Integer val) {
		return val != null ? val : 0;
	}

	/* ── Result DTO ───────────────────────────────────────────────────────── */
	public static class SyncResult {
		public final int created, updated, skipped;
		public final String message;

		public SyncResult(int c, int u, int s, String m) {
			created = c;
			updated = u;
			skipped = s;
			message = m;
		}
	}
}