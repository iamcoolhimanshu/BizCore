package com.codewithhimanshu.PriceList.controller;

import com.codewithhimanshu.PriceList.entity.*;
import com.codewithhimanshu.PriceList.repository.PriceListItem_Repository;
import com.codewithhimanshu.PriceList.service.PriceList_Service;
import org.apache.poi.ss.usermodel.*;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

@RestController
@CrossOrigin("*")
public class PriceListTemplate_Controller {

	@Autowired
	private PriceListItem_Repository priceListItemRepo;
	@Autowired
	private PriceList_Service service;

	private static final String XLSX_TYPE = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
	private static final String[] TEMPLATE_COLS = { "product_id", "product_name", "base_price", "cost_price",
			"discount_type", "discount_value", "min_quantity", "max_quantity" };

	@GetMapping("/api/price-lists/download-template")
	public ResponseEntity<byte[]> downloadTemplate() throws IOException {
		Workbook wb = new XSSFWorkbook();
		try {
			Sheet sheet = wb.createSheet("PriceListItems");
			CellStyle headerStyle = wb.createCellStyle();
			Font headerFont = wb.createFont();
			setFontBold(headerFont);
			headerStyle.setFont(headerFont);

			Row header = sheet.createRow(0);
			for (int i = 0; i < TEMPLATE_COLS.length; i++) {
				Cell c = header.createCell(i);
				c.setCellValue(TEMPLATE_COLS[i]);
				c.setCellStyle(headerStyle);
				sheet.setColumnWidth(i, 22 * 256);
			}
			// one example row to guide the user
			Row example = sheet.createRow(1);
			example.createCell(0).setCellValue(101);
			example.createCell(1).setCellValue("Sample Product");
			example.createCell(2).setCellValue(100.0);
			example.createCell(3).setCellValue(80.0);
			example.createCell(4).setCellValue("PERCENTAGE");
			example.createCell(5).setCellValue(0);
			example.createCell(6).setCellValue(1);
			example.createCell(7).setCellValue(0);

			ByteArrayOutputStream bos = new ByteArrayOutputStream();
			wb.write(bos);
			return ResponseEntity.ok()
					.header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=pricelist_template.xlsx")
					.contentType(MediaType.parseMediaType(XLSX_TYPE)).body(bos.toByteArray());
		} finally {
		}
	}

	/**
	 * Uploads an Excel file of items into the given price list (rows are appended).
	 */
	@PostMapping("/api/price-lists/{id}/upload-items")
	public ResponseEntity<?> uploadItems(@PathVariable Long id, @RequestParam("file") MultipartFile file) {
		if (service.getPriceListById(id) == null)
			return ResponseEntity.notFound().build();
		if (file == null || file.isEmpty())
			return ResponseEntity.badRequest().body("No file uploaded");

		List<PriceListItem_t> saved = new ArrayList<>();
		List<String> errors = new ArrayList<>();

		Workbook wb = null;
		try {
			wb = WorkbookFactory.create(file.getInputStream());
			Sheet sheet = wb.getSheetAt(0);
			for (int r = 1; r <= sheet.getLastRowNum(); r++) {
				Row row = sheet.getRow(r);
				if (row == null || isRowBlank(row))
					continue;
				try {
					PriceListItem_t item = new PriceListItem_t();
					item.setPriceListId(id);
					item.setProductId((int) getNumeric(row, 0));
					item.setProductName(getString(row, 1));
					item.setBasePrice(getDecimal(row, 2));
					item.setCostPrice(getDecimal(row, 3));
					String discType = getString(row, 4);
					item.setDiscountType(discType != null && !discType.trim().isEmpty() ? discType : "PERCENTAGE");
					BigDecimal discVal = getDecimal(row, 5);
					item.setDiscountValue(discVal != null ? discVal : BigDecimal.ZERO);
					Double minQ = getNullableNumeric(row, 6);
					item.setMinQuantity(minQ != null ? minQ.intValue() : 1);
					Double maxQ = getNullableNumeric(row, 7);
					if (maxQ != null)
						item.setMaxQuantity(maxQ.intValue());
					saved.add(service.saveItem(item));
				} catch (Exception rowEx) {
					errors.add("Row " + (r + 1) + ": " + rowEx.getMessage());
				}
			}
		} catch (Exception e) {
			return ResponseEntity.badRequest()
					.body("Could not read the uploaded file. Please use the provided .xlsx template.");
		}

		return ResponseEntity.ok(new UploadResult(saved.size(), errors));
	}

	/** Exports all items of a price list as an Excel file. */
	@GetMapping("/api/price-lists/{id}/export")
	public ResponseEntity<byte[]> exportItems(@PathVariable Long id) throws IOException {
		if (service.getPriceListById(id) == null)
			return ResponseEntity.notFound().build();

		List<PriceListItem_t> items = priceListItemRepo.findByPriceListId(id);
		Workbook wb = new XSSFWorkbook();
		try {
			Sheet sheet = wb.createSheet("Export");
			CellStyle headerStyle = wb.createCellStyle();
			Font headerFont = wb.createFont();
			setFontBold(headerFont);
			headerStyle.setFont(headerFont);

			Row header = sheet.createRow(0);
			for (int i = 0; i < TEMPLATE_COLS.length; i++) {
				Cell c = header.createCell(i);
				c.setCellValue(TEMPLATE_COLS[i]);
				c.setCellStyle(headerStyle);
				sheet.setColumnWidth(i, 22 * 256);
			}

			int r = 1;
			for (PriceListItem_t it : items) {
				Row row = sheet.createRow(r++);
				if (it.getProductId() != null)
					row.createCell(0).setCellValue(it.getProductId());
				row.createCell(1).setCellValue(it.getProductName() != null ? it.getProductName() : "");
				if (it.getBasePrice() != null)
					row.createCell(2).setCellValue(it.getBasePrice().doubleValue());
				if (it.getCostPrice() != null)
					row.createCell(3).setCellValue(it.getCostPrice().doubleValue());
				row.createCell(4).setCellValue(it.getDiscountType() != null ? it.getDiscountType() : "PERCENTAGE");
				if (it.getDiscountValue() != null)
					row.createCell(5).setCellValue(it.getDiscountValue().doubleValue());
				if (it.getMinQuantity() != null)
					row.createCell(6).setCellValue(it.getMinQuantity());
				if (it.getMaxQuantity() != null)
					row.createCell(7).setCellValue(it.getMaxQuantity());
			}

			ByteArrayOutputStream bos = new ByteArrayOutputStream();
			wb.write(bos);
			return ResponseEntity.ok()
					.header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=pricelist_export.xlsx")
					.contentType(MediaType.parseMediaType(XLSX_TYPE)).body(bos.toByteArray());
		} finally {
		}
	}

	// ── helpers ──
	private static final DataFormatter CELL_FORMATTER = new DataFormatter();

	private boolean isRowBlank(Row row) {
		for (int i = 0; i < TEMPLATE_COLS.length; i++) {
			Cell c = row.getCell(i);
			if (c != null) {
				String v = CELL_FORMATTER.formatCellValue(c);
				if (v != null && !v.trim().isEmpty()) {
					return false;
				}
			}
		}
		return true;
	}

	private String getString(Row row, int idx) {
		Cell c = row.getCell(idx);
		if (c == null)
			return null;
		String v = CELL_FORMATTER.formatCellValue(c);
		return (v != null && !v.trim().isEmpty()) ? v.trim() : null;
	}

	private double getNumeric(Row row, int idx) {
		String v = getString(row, idx);
		if (v == null || v.trim().isEmpty())
			throw new IllegalArgumentException("Missing required value in column " + TEMPLATE_COLS[idx]);
		return Double.parseDouble(v.trim());
	}

	private Double getNullableNumeric(Row row, int idx) {
		String v = getString(row, idx);
		if (v == null || v.trim().isEmpty())
			return null;
		try {
			return Double.parseDouble(v.trim());
		} catch (Exception e) {
			return null;
		}
	}

	private BigDecimal getDecimal(Row row, int idx) {
		Double v = getNullableNumeric(row, idx);
		return v != null ? BigDecimal.valueOf(v) : null;
	}

	private void setFontBold(Font font) {
		try {
			font.getClass().getMethod("setBold", boolean.class).invoke(font, true);
		} catch (Exception e) {
			try {
				font.getClass().getMethod("setBoldweight", short.class).invoke(font, (short) 700);
			} catch (Exception ignored) {
			}
		}
	}

	public static class UploadResult {
		public int itemsSaved;
		public List<String> errors;

		public UploadResult(int itemsSaved, List<String> errors) {
			this.itemsSaved = itemsSaved;
			this.errors = errors;
		}
	}
}