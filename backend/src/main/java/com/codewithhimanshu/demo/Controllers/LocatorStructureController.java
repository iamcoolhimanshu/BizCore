package com.codewithhimanshu.demo.Controllers;

import com.codewithhimanshu.demo.Entity.*;
import com.codewithhimanshu.demo.Services.LocatorStructureService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;



@RestController
@RequestMapping("/locator-structure")
@CrossOrigin("*")
public class LocatorStructureController {

    @Autowired
    private LocatorStructureService service;

    // ─────────────────────────────────────────────────────────────────────────
    // STRUCTURE HDR
    // ─────────────────────────────────────────────────────────────────────────

    @GetMapping("/getAll")
    public ResponseEntity<List<LocatorStructureHdr>> getAll() {
        return ResponseEntity.ok(service.getAllStructures());
    }

    @GetMapping("/getByOrg/{orgId}")
    public ResponseEntity<List<LocatorStructureHdr>> getByOrg(@PathVariable String orgId) {
        return ResponseEntity.ok(service.getStructuresByOrg(orgId));
    }

    @GetMapping("/getActiveByOrg/{orgId}")
    public ResponseEntity<List<LocatorStructureHdr>> getActiveByOrg(@PathVariable String orgId) {
        return ResponseEntity.ok(service.getActiveStructuresByOrg(orgId));
    }

    @GetMapping("/get/{id}")
    public ResponseEntity<LocatorStructureHdr> getById(@PathVariable Integer id) {
        return ResponseEntity.ok(service.getStructureById(id));
    }

    @PostMapping("/save")
    public ResponseEntity<LocatorStructureHdr> save(@RequestBody LocatorStructureHdr hdr) {
        return ResponseEntity.ok(service.saveStructure(hdr));
    }

    @PutMapping("/update/{id}")
    public ResponseEntity<LocatorStructureHdr> update(@PathVariable Integer id,
                                                        @RequestBody LocatorStructureHdr hdr) {
        return ResponseEntity.ok(service.updateStructure(id, hdr));
    }

    @DeleteMapping("/delete/{id}")
    public ResponseEntity<String> delete(@PathVariable Integer id) {
        service.deleteStructure(id);
        return ResponseEntity.ok("Locator structure deleted successfully");
    }

    // ─────────────────────────────────────────────────────────────────────────
    // SEGMENTS
    // ─────────────────────────────────────────────────────────────────────────

    @GetMapping("/segments/getByStructure/{structureId}")
    public ResponseEntity<List<LocatorStructureSegment>> getSegments(@PathVariable Integer structureId) {
        return ResponseEntity.ok(service.getSegmentsByStructure(structureId));
    }

    @PostMapping("/segments/save")
    public ResponseEntity<LocatorStructureSegment> saveSegment(@RequestBody LocatorStructureSegment seg) {
        return ResponseEntity.ok(service.saveSegment(seg));
    }

    @PutMapping("/segments/update/{id}")
    public ResponseEntity<LocatorStructureSegment> updateSegment(@PathVariable Integer id,
                                                                   @RequestBody LocatorStructureSegment seg) {
        return ResponseEntity.ok(service.updateSegment(id, seg));
    }

    @DeleteMapping("/segments/delete/{id}")
    public ResponseEntity<String> deleteSegment(@PathVariable Integer id) {
        service.deleteSegment(id);
        return ResponseEntity.ok("Segment deleted successfully");
    }

    // ─────────────────────────────────────────────────────────────────────────
    // VALUES
    // ─────────────────────────────────────────────────────────────────────────

    @GetMapping("/values/getBySegment/{segmentId}")
    public ResponseEntity<List<LocatorValueMaster>> getValuesBySegment(@PathVariable Integer segmentId) {
        return ResponseEntity.ok(service.getValuesBySegment(segmentId));
    }

    @GetMapping("/values/getAllByStructure/{structureId}")
    public ResponseEntity<List<LocatorValueMaster>> getAllValuesByStructure(@PathVariable Integer structureId) {
        return ResponseEntity.ok(service.getAllValuesByStructure(structureId));
    }

    @GetMapping("/values/getAll")
    public ResponseEntity<List<LocatorValueMaster>> getAllValues() {
        return ResponseEntity.ok(service.getAllValues());
    }

    @PostMapping("/values/save")
    public ResponseEntity<LocatorValueMaster> saveValue(@RequestBody LocatorValueMaster val) {
        return ResponseEntity.ok(service.saveValue(val));
    }

    @PutMapping("/values/update/{id}")
    public ResponseEntity<LocatorValueMaster> updateValue(@PathVariable Integer id,
                                                           @RequestBody LocatorValueMaster val) {
        return ResponseEntity.ok(service.updateValue(id, val));
    }

    @DeleteMapping("/values/delete/{id}")
    public ResponseEntity<String> deleteValue(@PathVariable Integer id) {
        service.deleteValue(id);
        return ResponseEntity.ok("Locator value deleted successfully");
    }
}