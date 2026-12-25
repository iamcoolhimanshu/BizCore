package com.codewithhimanshu.demo.Controllers;

import com.codewithhimanshu.demo.Entity.TagMapping;
import com.codewithhimanshu.demo.Services.TagMappingService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/TagMapping")
@CrossOrigin("*")
public class TagMappingController {

    @Autowired
    private TagMappingService service;

    @PostMapping("")
    public TagMapping save(@RequestBody TagMapping data) {
        return service.save(data);
    }

    @GetMapping("")
    public List<TagMapping> getAll() {
        return service.getAll();
    }

    @GetMapping("/{id}")
    public TagMapping getById(@PathVariable Integer id) {
        return service.getById(id);
    }

    @GetMapping("/entity/{entityType}/{entityId}")
    public List<TagMapping> getByEntity(@PathVariable String entityType, @PathVariable Integer entityId) {
        return service.getByEntity(entityType, entityId);
    }

    @GetMapping("/tag/{tagId}")
    public List<TagMapping> getByTagId(@PathVariable Integer tagId) {
        return service.getByTagId(tagId);
    }

    @PutMapping("/{id}")
    public TagMapping update(@RequestBody TagMapping data, @PathVariable Integer id) {
        return service.update(data, id);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Integer id) {
        service.deleteById(id);
    }
}
