package com.codewithhimanshu.demo.Controllers;

import com.codewithhimanshu.demo.Entity.SlaTier;
import com.codewithhimanshu.demo.Services.SlaTierService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/SlaTier")
@CrossOrigin("*")
public class SlaTierController {

    @Autowired
    private SlaTierService service;

    @PostMapping("")
    public SlaTier save(@RequestBody SlaTier data) {
        return service.save(data);
    }

    @GetMapping("")
    public List<SlaTier> getAll() {
        return service.getAll();
    }

    @GetMapping("/{id}")
    public SlaTier getById(@PathVariable Integer id) {
        return service.getById(id);
    }

    @GetMapping("/status/{status}")
    public List<SlaTier> getByStatus(@PathVariable String status) {
        return service.getByStatus(status);
    }

    @PutMapping("/{id}")
    public SlaTier update(@RequestBody SlaTier data, @PathVariable Integer id) {
        return service.update(data, id);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Integer id) {
        service.deleteById(id);
    }
}
