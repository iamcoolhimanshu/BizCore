package com.codewithhimanshu.demo.Controllers;

import com.codewithhimanshu.demo.Entity.TagMaster;
import com.codewithhimanshu.demo.Services.TagMasterService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/TagMaster")
@CrossOrigin("*")
public class TagMasterController {

    @Autowired
    private TagMasterService service;

    @PostMapping("")
    public TagMaster save(@RequestBody TagMaster data) {
        return service.save(data);
    }

    @GetMapping("")
    public List<TagMaster> getAll() {
        return service.getAll();
    }

    @GetMapping("/{id}")
    public TagMaster getById(@PathVariable Integer id) {
        return service.getById(id);
    }

    @GetMapping("/status/{status}")
    public List<TagMaster> getByStatus(@PathVariable String status) {
        return service.getByStatus(status);
    }

    @GetMapping("/type/{tagType}")
    public List<TagMaster> getByType(@PathVariable String tagType) {
        return service.getByType(tagType);
    }

    @GetMapping("/scope/{tagScope}")
    public List<TagMaster> getByScope(@PathVariable String tagScope) {
        return service.getByScope(tagScope);
    }

    @PutMapping("/{id}")
    public TagMaster update(@RequestBody TagMaster data, @PathVariable Integer id) {
        return service.update(data, id);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Integer id) {
        service.deleteById(id);
    }
}
