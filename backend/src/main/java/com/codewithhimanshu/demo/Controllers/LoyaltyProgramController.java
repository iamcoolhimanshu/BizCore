package com.codewithhimanshu.demo.Controllers;

import java.util.List;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import com.codewithhimanshu.demo.Entity.LoyaltyProgram;
import com.codewithhimanshu.demo.Services.LoyaltyProgramService;

@RestController
@RequestMapping("/LoyaltyProgram")
@CrossOrigin("*")
public class LoyaltyProgramController {

    @Autowired
    private LoyaltyProgramService service;

    @PostMapping("")
    public LoyaltyProgram save(@RequestBody LoyaltyProgram data) {
        return service.savedata(data);
    }

    @GetMapping("")
    public List<LoyaltyProgram> getAll() {
        return service.getAll();
    }

    @GetMapping("/{id}")
    public LoyaltyProgram getById(@PathVariable Integer id) {
        return service.getById(id);
    }

    @PutMapping("/{id}")
    public LoyaltyProgram update(@RequestBody LoyaltyProgram data, @PathVariable Integer id) {
        return service.update(data, id);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Integer id) {
        service.deleteById(id);
    }
}
