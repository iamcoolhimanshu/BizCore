package com.codewithhimanshu.demo.Controllers;

import java.util.List;
import java.util.Map;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import com.codewithhimanshu.demo.Entity.MarketingCrmActivity;
import com.codewithhimanshu.demo.Services.MarketingCrmActivityService;

@RestController
@RequestMapping("/marketing/activity")
@CrossOrigin("*")
public class MarketingCrmActivityController {

    @Autowired
    private MarketingCrmActivityService service;

    // POST /marketing/activity
    @PostMapping("")
    public ResponseEntity<MarketingCrmActivity> create(@RequestBody MarketingCrmActivity data) {
        return ResponseEntity.ok(service.save(data));
    }

    // GET /marketing/activity
    @GetMapping("")
    public ResponseEntity<List<MarketingCrmActivity>> getAll() {
        return ResponseEntity.ok(service.getAll());
    }

    // GET /marketing/activity/{id}
    @GetMapping("/{id}")
    public ResponseEntity<MarketingCrmActivity> getById(@PathVariable Integer id) {
        MarketingCrmActivity a = service.getById(id);
        return a != null ? ResponseEntity.ok(a) : ResponseEntity.notFound().build();
    }

    // GET /marketing/activity/status/{status}
    @GetMapping("/status/{status}")
    public ResponseEntity<List<MarketingCrmActivity>> getByStatus(@PathVariable String status) {
        return ResponseEntity.ok(service.getByStatus(status));
    }

    // GET /marketing/activity/type/{type}
    @GetMapping("/type/{type}")
    public ResponseEntity<List<MarketingCrmActivity>> getByType(@PathVariable String type) {
        return ResponseEntity.ok(service.getByType(type));
    }

    // GET /marketing/activity/search?q=...
    @GetMapping("/search")
    public ResponseEntity<List<MarketingCrmActivity>> search(@RequestParam String q) {
        return ResponseEntity.ok(service.search(q));
    }

    // GET /marketing/activity/stats
    @GetMapping("/stats")
    public ResponseEntity<Map<String, Object>> getStats() {
        return ResponseEntity.ok(Map.of(
            "total_revenue_attributed", service.getTotalRevenue(),
            "total_reach",              service.getTotalReach()
        ));
    }

    // PUT /marketing/activity/{id}
    @PutMapping("/{id}")
    public ResponseEntity<MarketingCrmActivity> update(@RequestBody MarketingCrmActivity data, @PathVariable Integer id) {
        return ResponseEntity.ok(service.update(data, id));
    }

    // DELETE /marketing/activity/{id}
    @DeleteMapping("/{id}")
    public ResponseEntity<String> delete(@PathVariable Integer id) {
        service.deleteById(id);
        return ResponseEntity.ok("Marketing activity deleted: " + id);
    }
}
