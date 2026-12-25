package com.codewithhimanshu.calendar.controller;

import com.codewithhimanshu.calendar.entity.CalendarAssignmentHistory;
import com.codewithhimanshu.calendar.entity.CompanyCalendarMapping;
import com.codewithhimanshu.calendar.entity.EngineerException;
import com.codewithhimanshu.calendar.entity.LocationException;
import com.codewithhimanshu.calendar.service.CalendarExceptionService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/calendar")
@CrossOrigin("*")
@RequiredArgsConstructor
public class CalendarExceptionController {

    private final CalendarExceptionService service;

    @GetMapping("/exceptions/stats")
    public Map<String, Object> getStats() {
        return service.getExceptionStats();
    }

    // ── Location-Based Exceptions ─────────────────────────────────────────────

    @GetMapping("/exceptions/location")
    public List<LocationException> getLocationExceptions() {
        return service.getAllLocationExceptions();
    }

    @PostMapping("/exceptions/location")
    public ResponseEntity<?> createLocationException(@RequestBody LocationException ex) {
        try {
            return ResponseEntity.ok(service.saveLocationException(ex));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @PutMapping("/exceptions/location/{id}")
    public ResponseEntity<?> updateLocationException(@PathVariable Long id, @RequestBody LocationException ex) {
        try {
            ex.setId(id);
            return ResponseEntity.ok(service.saveLocationException(ex));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @PatchMapping("/exceptions/location/{id}/status")
    public ResponseEntity<?> changeLocationExceptionStatus(@PathVariable Long id, @RequestBody Map<String, String> body) {
        try {
            return ResponseEntity.ok(service.changeLocationExceptionStatus(id, body.getOrDefault("status", "RESOLVED")));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @DeleteMapping("/exceptions/location/{id}")
    public ResponseEntity<?> deleteLocationException(@PathVariable Long id) {
        try {
            service.deleteLocationException(id);
            return ResponseEntity.ok(Map.of("deleted", true));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    // ── Engineer-Based Exceptions ─────────────────────────────────────────────

    @GetMapping("/exceptions/engineer")
    public List<EngineerException> getEngineerExceptions() {
        return service.getAllEngineerExceptions();
    }

    @PostMapping("/exceptions/engineer")
    public ResponseEntity<?> createEngineerException(@RequestBody EngineerException ex) {
        try {
            return ResponseEntity.ok(service.saveEngineerException(ex));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @PutMapping("/exceptions/engineer/{id}")
    public ResponseEntity<?> updateEngineerException(@PathVariable Long id, @RequestBody EngineerException ex) {
        try {
            ex.setId(id);
            return ResponseEntity.ok(service.saveEngineerException(ex));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @PatchMapping("/exceptions/engineer/{id}/status")
    public ResponseEntity<?> changeEngineerExceptionStatus(@PathVariable Long id, @RequestBody Map<String, String> body) {
        try {
            return ResponseEntity.ok(service.changeEngineerExceptionStatus(id, body.getOrDefault("status", "RESOLVED")));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @DeleteMapping("/exceptions/engineer/{id}")
    public ResponseEntity<?> deleteEngineerException(@PathVariable Long id) {
        try {
            service.deleteEngineerException(id);
            return ResponseEntity.ok(Map.of("deleted", true));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    // ── Company Calendar Mappings & History ───────────────────────────────────

    @GetMapping("/company-mappings")
    public List<CompanyCalendarMapping> getCompanyMappings(@RequestParam(required = false) Integer companyId) {
        return service.getCompanyMappings(companyId);
    }

    @PostMapping("/company-mappings")
    public ResponseEntity<?> saveCompanyMapping(@RequestBody CompanyCalendarMapping mapping) {
        return ResponseEntity.ok(service.saveCompanyMapping(mapping));
    }

    @GetMapping("/history")
    public List<CalendarAssignmentHistory> getHistory(
            @RequestParam(required = false) String entityType,
            @RequestParam(required = false) Long entityId) {
        return service.getHistory(entityType, entityId);
    }
}
