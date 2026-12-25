package com.codewithhimanshu.demo.Controllers;

import java.util.List;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import com.codewithhimanshu.demo.Entity.Cart;
import com.codewithhimanshu.demo.Services.CartService;

@RestController
@RequestMapping("/Cart")
@CrossOrigin("*")
public class CartController {

	@Autowired
	private CartService service;

	@PostMapping("")
	public Cart save(@RequestBody Cart data) {
		return service.savedata(data);
	}

	@GetMapping("")
	public List<Cart> getAll() {
		return service.getAll();
	}

	@GetMapping("/{id}")
	public Cart getById(@PathVariable Integer id) {
		return service.getById(id);
	}

	@PutMapping("/{id}")
	public Cart update(@RequestBody Cart data, @PathVariable Integer id) {
		return service.update(data, id);
	}

	@DeleteMapping("/{id}")
	public void delete(@PathVariable Integer id) {
		service.deleteById(id);
	}
}
