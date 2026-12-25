package com.codewithhimanshu.demo.Controllers;

import com.codewithhimanshu.demo.Entity.ProductTag;
import com.codewithhimanshu.demo.Services.ProductTagService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/ProductTag")
@CrossOrigin("*")
public class ProductTagController {

    @Autowired
    private ProductTagService service;

    @PostMapping("")
    public ProductTag save(@RequestBody ProductTag data) {
        return service.save(data);
    }

    @GetMapping("")
    public List<ProductTag> getAll() {
        return service.getAll();
    }

    @GetMapping("/{id}")
    public ProductTag getById(@PathVariable Integer id) {
        return service.getById(id);
    }

    @GetMapping("/type/{tagType}")
    public List<ProductTag> getByTagType(@PathVariable String tagType) {
        return service.getByTagType(tagType);
    }

    @PutMapping("/{id}")
    public ProductTag update(@RequestBody ProductTag data, @PathVariable Integer id) {
        return service.update(data, id);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Integer id) {
        service.deleteById(id);
    }
}
