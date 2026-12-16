package com.realnet.demo.Services;

import java.util.*;
import com.realnet.demo.Repository.ProductRepository;
import com.realnet.demo.Entity.Product;
import com.realnet.demo.Entity.Product_ListFilter1;
import com.realnet.users.service1.AppUserServiceImpl;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
public class Product_ListFilter1Service {

	@Autowired
	private ProductRepository Repository;

	@Autowired
	private AppUserServiceImpl appUserService;

	public List<Product_ListFilter1> getlistbuilder() {
		Long accountId = appUserService.getLoggedInUserAccountId();

		List<Product> list;
		if (accountId == null) {
			
			list = Repository.findAll();
		} else {
			
			list = Repository.findByAccountId(accountId);
		}

		ArrayList<Product_ListFilter1> l = new ArrayList<>();
		for (Product data : list) {
			Product_ListFilter1 dummy = new Product_ListFilter1();
			dummy.setId(data.getId());
			dummy.setProduct_name(data.getProduct_name());
			l.add(dummy);
		}
		return l;
	}
}