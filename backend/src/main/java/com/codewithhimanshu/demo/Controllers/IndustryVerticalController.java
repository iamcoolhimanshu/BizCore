package com.codewithhimanshu.demo.Controllers;

import com.codewithhimanshu.demo.Entity.IndustryVertical;
import com.codewithhimanshu.demo.Services.IndustryVerticalService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/IndustryVertical")
@CrossOrigin("*")
public class IndustryVerticalController {

    @Autowired
    private IndustryVerticalService service;

    @PostMapping("")
    public IndustryVertical save(@RequestBody IndustryVertical data) {
        return service.save(data);
    }

    @GetMapping("")
    public List<IndustryVertical> getAll() {
        return service.getAll();
    }

    @GetMapping("/{id}")
    public IndustryVertical getById(@PathVariable Integer id) {
        return service.getById(id);
    }

    @GetMapping("/status/{status}")
    public List<IndustryVertical> getByStatus(@PathVariable String status) {
        return service.getByStatus(status);
    }

    @GetMapping("/segment/{businessSegmentId}")
    public List<IndustryVertical> getBySegment(@PathVariable Integer businessSegmentId) {
        return service.getBySegment(businessSegmentId);
    }

    @PutMapping("/{id}")
    public IndustryVertical update(@RequestBody IndustryVertical data, @PathVariable Integer id) {
        return service.update(data, id);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Integer id) {
        service.deleteById(id);
    }
}
