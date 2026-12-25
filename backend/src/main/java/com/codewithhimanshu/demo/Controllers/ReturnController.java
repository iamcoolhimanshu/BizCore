package com.codewithhimanshu.demo.Controllers;

import java.util.List;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import com.codewithhimanshu.demo.Entity.Return;
import com.codewithhimanshu.demo.Services.ReturnService;

@RestController
@RequestMapping("/Return")
@CrossOrigin("*")
public class ReturnController {

    @Autowired
    private ReturnService service;

    @PostMapping("")
    public Return save(@RequestBody Return data) {
        return service.savedata(data);
    }

    @GetMapping("")
    public List<Return> getAll() {
        return service.getAll();
    }

    @GetMapping("/{id}")
    public Return getById(@PathVariable Integer id) {
        return service.getById(id);
    }

    @PutMapping("/{id}")
    public Return update(@RequestBody Return data, @PathVariable Integer id) {
        return service.update(data, id);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Integer id) {
        service.deleteById(id);
    }
}
