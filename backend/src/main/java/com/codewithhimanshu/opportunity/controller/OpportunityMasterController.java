package com.codewithhimanshu.opportunity.controller;

import com.codewithhimanshu.opportunity.entity.OpportunityMaster;
import com.codewithhimanshu.opportunity.service.OpportunityMasterService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/opportunity")
public class OpportunityMasterController {

    @Autowired
    private OpportunityMasterService service;

    /** GET /opportunity/getAll */
    @GetMapping("/getAll")
    public List<OpportunityMaster> getAll() {
        return service.getAll();
    }

    /** GET /opportunity/get/{id} */
    @GetMapping("/get/{id}")
    public ResponseEntity<?> getById(@PathVariable Long id) {
        return ResponseEntity.ok(service.getById(id));
    }

    /** GET /opportunity/byProspect/{prospectId} */
    @GetMapping("/byProspect/{prospectId}")
    public List<OpportunityMaster> byProspect(@PathVariable Long prospectId) {
        return service.getByProspect(prospectId);
    }

    /** GET /opportunity/byStage/{stage} */
    @GetMapping("/byStage/{stage}")
    public List<OpportunityMaster> byStage(@PathVariable String stage) {
        return service.getByStage(stage);
    }

    /** GET /opportunity/dashboard */
    @GetMapping("/dashboard")
    public ResponseEntity<Map<String, Object>> dashboard() {
        return ResponseEntity.ok(service.getDashboardStats());
    }

    /** POST /opportunity/add */
    @PostMapping("/add")
    public ResponseEntity<?> create(@RequestBody OpportunityMaster o) {
        return ResponseEntity.ok(service.create(o));
    }

    /** PUT /opportunity/update/{id} */
    @PutMapping("/update/{id}")
    public ResponseEntity<?> update(@PathVariable Long id, @RequestBody OpportunityMaster o) {
        return ResponseEntity.ok(service.update(id, o));
    }

    /** DELETE /opportunity/delete/{id} */
    @DeleteMapping("/delete/{id}")
    public ResponseEntity<?> delete(@PathVariable Long id) {
        service.delete(id);
        return ResponseEntity.ok(Map.of("message", "Opportunity deleted successfully"));
    }
}