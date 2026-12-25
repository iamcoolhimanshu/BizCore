package com.codewithhimanshu.databank.controller;

import com.codewithhimanshu.databank.entity.DataBankDocument;
import com.codewithhimanshu.databank.entity.DataBankMaster;
import com.codewithhimanshu.databank.service.DataBankConverterService;
import com.codewithhimanshu.databank.service.DataBankDocumentService;
import com.codewithhimanshu.databank.service.DataBankService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/databank")
@CrossOrigin("*")
public class DataBankController {

	@Autowired
	private DataBankService databankService;

	@Autowired
	private DataBankDocumentService documentService;

	@Autowired
	private DataBankConverterService converterService;

	@PostMapping("/create")
	public ResponseEntity<?> create(@RequestBody Map<String, Object> body) {
		DataBankMaster master = databankService.create((String) body.get("databankName"), (String) body.get("name"),
				(String) body.get("description"), (String) body.get("source"), (String) body.get("keyword"),
				(String) body.get("category"), (String) body.get("city"), (String) body.get("state"),
				(String) body.get("country"), toInt(body.get("numberOfLeads")));
		return ResponseEntity.status(HttpStatus.CREATED).body(master);
	}

	@PostMapping("/prepare")
	public ResponseEntity<?> prepare(@RequestBody Map<String, Object> body) {
		DataBankMaster master = databankService.prepare((String) body.get("databankName"), (String) body.get("name"),
				(String) body.get("description"), (String) body.get("source"), (String) body.get("keyword"),
				(String) body.get("category"), (String) body.get("city"), (String) body.get("state"),
				(String) body.get("country"));
		return ResponseEntity.status(HttpStatus.CREATED).body(master);
	}

	@GetMapping
	public List<DataBankMaster> getAll() {
		return databankService.getAll();
	}

	@GetMapping("/{id}")
	public ResponseEntity<?> getById(@PathVariable Long id) {
		return ResponseEntity.ok(databankService.getById(id));
	}

	@DeleteMapping("/{id}")
	public ResponseEntity<?> delete(@PathVariable Long id) {
		databankService.delete(id);
		return ResponseEntity.ok(Map.of("deleted", true, "id", id));
	}

	@GetMapping("/{id}/documents")
	public List<DataBankDocument> getDocuments(@PathVariable Long id) {
		return databankService.getDocuments(id);
	}

	@GetMapping("/document/{id}")
	public ResponseEntity<?> getDocument(@PathVariable Long id) {
		return ResponseEntity.ok(documentService.getById(id));
	}

	@PutMapping("/document/{id}")
	public ResponseEntity<?> updateDocument(@PathVariable Long id, @RequestBody DataBankDocument body) {
		return ResponseEntity.ok(documentService.update(id, body));
	}

	@PostMapping("/document/{id}/scrape")
	public ResponseEntity<?> scrapeDocument(@PathVariable Long id) {
		return ResponseEntity.ok(documentService.scrape(id));
	}

	@PostMapping("/document/{id}/convert-to-lead")
	public ResponseEntity<?> convertToLead(@PathVariable Long id) {
		return ResponseEntity.ok(converterService.convert(id));
	}

	private Integer toInt(Object o) {
		return o == null ? null : ((Number) o).intValue();
	}
}