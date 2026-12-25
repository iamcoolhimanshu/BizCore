package com.codewithhimanshu.demo.Controllers;

import java.util.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import com.codewithhimanshu.demo.Entity.*;
import com.codewithhimanshu.demo.Services.*;
import com.codewithhimanshu.demo.Repository.*;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;

@RestController
@RequestMapping("/Customer360")
@CrossOrigin("*")
public class Customer360Controller {

	@Autowired
	private ContactRepository contactRepository;
	@Autowired
	private LoyaltyProgramRepository loyaltyRepository;
	@Autowired
	private CartRepository cartRepository;
	@Autowired
	private ReturnRepository returnRepository;
	@Autowired
	private ComplaintTicketRepository ticketRepository;
	@Autowired
	private HouseholdRepository householdRepository;
	@Autowired
	private AppUserServiceImpl appUserService;

	@GetMapping("/{contactId}")
	public Map<String, Object> getCustomer360(@PathVariable Integer contactId) {
		Map<String, Object> view = new LinkedHashMap<>();

		Long accountId = appUserService.getLoggedInUserAccountId();

		// Verify the requested contact belongs to the logged-in user's account
		contactRepository.findById(contactId).ifPresent(c -> {
			if (accountId == null || accountId.equals(c.getAccountId())) {
				view.put("profile", c);
			}
		});

		// If profile wasn't added (unauthorized access), return empty
		if (!view.containsKey("profile")) {
			return view;
		}

		String cid = String.valueOf(contactId);
		List<LoyaltyProgram> loyaltyEntries = loyaltyRepository.findAll().stream()
				.filter(l -> cid.equals(l.getContact_id())
						&& (accountId == null || accountId.equals(l.getAccountId())))
				.collect(java.util.stream.Collectors.toList());
		view.put("loyalty", loyaltyEntries);

		List<Cart> carts = cartRepository.findAll().stream()
				.filter(c -> cid.equals(c.getContact_id())
						&& (accountId == null || accountId.equals(c.getAccountId())))
				.collect(java.util.stream.Collectors.toList());
		view.put("carts", carts);

		List<Return> returns = returnRepository.findAll().stream()
				.filter(r -> cid.equals(r.getContact_id())
						&& (accountId == null || accountId.equals(r.getAccountId())))
				.collect(java.util.stream.Collectors.toList());
		view.put("returns", returns);

		List<ComplaintTicket> tickets = ticketRepository.findAll().stream()
				.filter(t -> cid.equals(t.getContact_id())
						&& (accountId == null || accountId.equals(t.getAccountId())))
				.collect(java.util.stream.Collectors.toList());
		view.put("tickets", tickets);

		return view;
	}

	@GetMapping("")
	public List<Map<String, Object>> getAllCustomerSummaries() {
		Long accountId = appUserService.getLoggedInUserAccountId();
		List<Map<String, Object>> result = new ArrayList<>();

		List<Contact> contacts = accountId != null
				? contactRepository.findByAccountId(accountId)
				: contactRepository.findAll();

		contacts.forEach(c -> {
			Map<String, Object> row = new LinkedHashMap<>();
			row.put("id", c.getId());
			row.put("name", (c.getFirst_name() != null ? c.getFirst_name() : "") + " "
					+ (c.getLast_name() != null ? c.getLast_name() : ""));
			row.put("email", c.getEmail());
			row.put("phone", c.getPhone());
			row.put("loyalty_tier", c.getLoyalty_tier());
			row.put("loyalty_id", c.getLoyalty_id());
			row.put("customer_type", c.getCustomer_type());
			row.put("customer_state", c.getCustomer_state());
			row.put("preferred_channel", c.getPreferred_channel());
			row.put("preferred_store", c.getPreferred_store());
			row.put("dob", c.getDob());
			row.put("gender", c.getGender());
			result.add(row);
		});
		return result;
	}
}