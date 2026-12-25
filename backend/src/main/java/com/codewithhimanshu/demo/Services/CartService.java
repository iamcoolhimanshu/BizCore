package com.codewithhimanshu.demo.Services;

import com.codewithhimanshu.demo.Repository.CartRepository;
import com.codewithhimanshu.demo.Entity.Cart;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;
import java.util.List;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
public class CartService {

	@Autowired
	private CartRepository repository;

	@Autowired
	private AppUserServiceImpl appUserService;

	private Long currentUserId() {
		try {
			return appUserService.getLoggedInUserId();
		} catch (Exception e) {
			return null;
		}
	}

	public Cart savedata(Cart data) {
		Long accountId = appUserService.getLoggedInUserAccountId();
		if (accountId != null)
			data.setAccountId(accountId);
		data.setCreatedBy(currentUserId());
		data.setUpdatedBy(currentUserId());
		return repository.save(data);
	}

	public List<Cart> getAll() {
		Long accountId = appUserService.getLoggedInUserAccountId();
		return accountId == null ? repository.findAll() : repository.findByAccountId(accountId);
	}

	public Cart getById(Integer id) {
		return repository.findById(id).orElse(null);
	}

	public void deleteById(Integer id) {
		repository.deleteById(id);
	}

	public Cart update(Cart data, Integer id) {
		Cart old = repository.findById(id).orElse(null);
		if (old == null)
			return data;
		if (data.getCart_ref() != null)
			old.setCart_ref(data.getCart_ref());
		if (data.getCustomer_name() != null)
			old.setCustomer_name(data.getCustomer_name());
		if (data.getContact_id() != null)
			old.setContact_id(data.getContact_id());
		if (data.getChannel() != null)
			old.setChannel(data.getChannel());
		if (data.getItem_count() != null)
			old.setItem_count(data.getItem_count());
		if (data.getCart_value() != null)
			old.setCart_value(data.getCart_value());
		if (data.getStatus() != null)
			old.setStatus(data.getStatus());
		if (data.getAbandoned_at() != null)
			old.setAbandoned_at(data.getAbandoned_at());
		if (data.getRecovery_sent() != null)
			old.setRecovery_sent(data.getRecovery_sent());
		if (data.getItems_json() != null)
			old.setItems_json(data.getItems_json());
		if (data.getCoupon_applied() != null)
			old.setCoupon_applied(data.getCoupon_applied());
		old.setUpdatedBy(currentUserId());
		return repository.save(old);
	}

	public Cart createFromOrder(String orderRef, String contactId, String customerName, String channel,
			Integer itemCount, Double cartValue, String itemsJson, String coupon, String status, Long accountId) {
		Cart cart = new Cart();
		cart.setAccountId(accountId);
		cart.setCart_ref(orderRef);
		cart.setContact_id(contactId);
		cart.setCustomer_name(customerName != null ? customerName : "");
		cart.setChannel(channel != null ? channel : "Web");
		cart.setItem_count(itemCount);
		cart.setCart_value(cartValue);
		cart.setItems_json(itemsJson);
		cart.setCoupon_applied(coupon);
		cart.setStatus(status != null ? status : "Active");
		cart.setRecovery_sent("No");
		cart.setCreatedBy(currentUserId());
		cart.setUpdatedBy(currentUserId());
		return repository.save(cart);
	}
}