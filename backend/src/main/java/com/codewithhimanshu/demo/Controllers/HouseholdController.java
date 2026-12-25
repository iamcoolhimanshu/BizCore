package com.codewithhimanshu.demo.Controllers;

import java.util.List;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import com.codewithhimanshu.demo.Entity.Household;
import com.codewithhimanshu.demo.Services.HouseholdService;

@RestController
@RequestMapping("/Household")
@CrossOrigin("*")
public class HouseholdController {

    @Autowired
    private HouseholdService service;

    @PostMapping("")
    public Household save(@RequestBody Household data) {
        return service.savedata(data);
    }

    @GetMapping("")
    public List<Household> getAll() {
        return service.getAll();
    }

    @GetMapping("/{id}")
    public Household getById(@PathVariable Integer id) {
        return service.getById(id);
    }

    @PutMapping("/{id}")
    public Household update(@RequestBody Household data, @PathVariable Integer id) {
        return service.update(data, id);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Integer id) {
        service.deleteById(id);
    }
}
