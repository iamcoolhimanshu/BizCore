package com.codewithhimanshu.pos.service;

import com.codewithhimanshu.pos.entity.PosPrintTemplate;
import com.codewithhimanshu.pos.repository.PosPrintTemplateRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import javax.annotation.PostConstruct;
import java.util.List;
import java.util.Optional;

@Service
public class PosPrintTemplateService {

	@Autowired
	private PosPrintTemplateRepository repository;

	@PostConstruct
	public void init() {
		try {
			seedDefaultTemplatesIfEmpty();
		} catch (Exception e) {
			System.err.println("Notice: Could not seed POS print templates at startup: " + e.getMessage());
		}
	}

	public List<PosPrintTemplate> getAll(String templateType, Long storeId) {
		seedDefaultTemplatesIfEmpty();
		if (storeId != null && templateType != null && !templateType.isEmpty()) {
			return repository.findByStoreIdAndTemplateType(storeId, templateType.toUpperCase());
		} else if (storeId != null) {
			return repository.findByStoreId(storeId);
		} else if (templateType != null && !templateType.isEmpty()) {
			return repository.findByTemplateType(templateType.toUpperCase());
		}
		return repository.findAll();
	}

	public List<PosPrintTemplate> getActive(String templateType) {
		seedDefaultTemplatesIfEmpty();
		if (templateType != null && !templateType.isEmpty()) {
			return repository.findByTemplateTypeAndIsActiveTrue(templateType.toUpperCase());
		}
		return repository.findAll();
	}

	public Optional<PosPrintTemplate> getById(Long id) {
		return repository.findById(id);
	}

	public Optional<PosPrintTemplate> getDefaultTemplate(String templateType, Long storeId) {
		seedDefaultTemplatesIfEmpty();
		if (templateType == null || templateType.isEmpty()) {
			templateType = "INVOICE";
		}
		Optional<PosPrintTemplate> def = repository.findByTemplateTypeAndIsDefaultTrue(templateType.toUpperCase());
		if (def.isPresent()) {
			return def;
		}
		List<PosPrintTemplate> list = repository.findByTemplateTypeAndIsActiveTrue(templateType.toUpperCase());
		return list.isEmpty() ? Optional.empty() : Optional.of(list.get(0));
	}

	@Transactional
	public PosPrintTemplate saveOrUpdate(PosPrintTemplate template) {
		if (template.getTemplateType() == null || template.getTemplateType().trim().isEmpty()) {
			template.setTemplateType("INVOICE");
		}
		template.setTemplateType(template.getTemplateType().trim().toUpperCase());

		if (Boolean.TRUE.equals(template.getIsDefault())) {
			if (template.getStoreId() != null) {
				repository.clearDefaultsByTypeAndStore(template.getTemplateType(), template.getStoreId());
			} else {
				repository.clearDefaultsByType(template.getTemplateType());
			}
		}

		return repository.save(template);
	}

	@Transactional
	public PosPrintTemplate setDefault(Long id) {
		PosPrintTemplate t = repository.findById(id)
				.orElseThrow(() -> new IllegalArgumentException("Template not found with ID: " + id));
		if (t.getStoreId() != null) {
			repository.clearDefaultsByTypeAndStore(t.getTemplateType(), t.getStoreId());
		} else {
			repository.clearDefaultsByType(t.getTemplateType());
		}
		t.setIsDefault(true);
		t.setIsActive(true);
		return repository.save(t);
	}

	@Transactional
	public PosPrintTemplate duplicate(Long id) {
		PosPrintTemplate source = repository.findById(id)
				.orElseThrow(() -> new IllegalArgumentException("Template not found with ID: " + id));

		PosPrintTemplate copy = new PosPrintTemplate();
		copy.setTemplateName(source.getTemplateName() + " (Copy)");
		copy.setTemplateType(source.getTemplateType());
		copy.setDescription(source.getDescription());
		copy.setPaperSize(source.getPaperSize());
		copy.setPaperWidth(source.getPaperWidth());
		copy.setPaperHeight(source.getPaperHeight());
		copy.setOrientation(source.getOrientation());
		copy.setIsDefault(false);
		copy.setIsActive(true);
		copy.setIsSystem(false);
		copy.setStoreId(source.getStoreId());
		copy.setStoreName(source.getStoreName());
		copy.setCompanyId(source.getCompanyId());
		copy.setTemplateConfig(source.getTemplateConfig());

		return repository.save(copy);
	}

	@Transactional
	public void delete(Long id) {
		PosPrintTemplate t = repository.findById(id)
				.orElseThrow(() -> new IllegalArgumentException("Template not found with ID: " + id));
		if (Boolean.TRUE.equals(t.getIsSystem())) {
			throw new IllegalStateException("System default templates cannot be deleted");
		}
		repository.delete(t);
	}

	@Transactional
	public synchronized void seedDefaultTemplatesIfEmpty() {
		try {
			long count = repository.count();
			if (count > 0) return;

			// 1. INVOICE - Standard 80mm Thermal (Default)
			PosPrintTemplate inv80 = new PosPrintTemplate();
			inv80.setTemplateName("Thermal Receipt (80mm Standard)");
			inv80.setTemplateType("INVOICE");
			inv80.setDescription("Standard 80mm thermal roll for fast POS checkout counters with barcode and taxes.");
			inv80.setPaperSize("80mm");
			inv80.setPaperWidth(80.0);
			inv80.setPaperHeight(0.0);
			inv80.setOrientation("PORTRAIT");
			inv80.setIsDefault(true);
			inv80.setIsActive(true);
			inv80.setIsSystem(true);
			inv80.setStoreName("SureCRM SuperStore");
			inv80.setTemplateConfig("{"
					+ "\"storeName\":\"SureCRM SuperStore\","
					+ "\"storeAddress\":\"Tech Park, Sector 62, Noida, UP\","
					+ "\"storePhone\":\"+91 98765 43210\","
					+ "\"storeEmail\":\"store@surecrm.com\","
					+ "\"gstin\":\"07AAAAA0000A1Z5\","
					+ "\"tagline\":\"Quality & Freshness Guaranteed\","
					+ "\"currencySymbol\":\"Rs.\","
					+ "\"showLogo\":true,"
					+ "\"showStoreName\":true,"
					+ "\"showAddress\":true,"
					+ "\"showPhone\":true,"
					+ "\"showGst\":true,"
					+ "\"showCustomer\":true,"
					+ "\"showCashier\":true,"
					+ "\"showTerminal\":true,"
					+ "\"showLineItems\":true,"
					+ "\"showRate\":true,"
					+ "\"showTax\":true,"
					+ "\"showDiscount\":true,"
					+ "\"showTotalSavings\":true,"
					+ "\"showBarcode\":true,"
					+ "\"showQrCode\":false,"
					+ "\"showFooter\":true,"
					+ "\"fontSize\":12,"
					+ "\"customFooterText\":\"Thank you for shopping with us! Please visit again.\","
					+ "\"termsConditions\":\"Goods once sold cannot be returned without receipt.\""
					+ "}");
			repository.save(inv80);

			// 2. INVOICE - Compact 58mm Thermal
			PosPrintTemplate inv58 = new PosPrintTemplate();
			inv58.setTemplateName("Mobile Compact Receipt (58mm)");
			inv58.setTemplateType("INVOICE");
			inv58.setDescription("Ultra-compact 58mm receipt layout tailored for handheld Bluetooth / mPOS mobile printers.");
			inv58.setPaperSize("58mm");
			inv58.setPaperWidth(58.0);
			inv58.setPaperHeight(0.0);
			inv58.setOrientation("PORTRAIT");
			inv58.setIsDefault(false);
			inv58.setIsActive(true);
			inv58.setIsSystem(true);
			inv58.setStoreName("SureCRM SuperStore");
			inv58.setTemplateConfig("{"
					+ "\"storeName\":\"SureCRM SuperStore\","
					+ "\"storeAddress\":\"Tech Park, Sector 62, Noida, UP\","
					+ "\"storePhone\":\"+91 98765 43210\","
					+ "\"storeEmail\":\"store@surecrm.com\","
					+ "\"gstin\":\"07AAAAA0000A1Z5\","
					+ "\"currencySymbol\":\"Rs.\","
					+ "\"showLogo\":false,"
					+ "\"showStoreName\":true,"
					+ "\"showAddress\":false,"
					+ "\"showPhone\":true,"
					+ "\"showGst\":true,"
					+ "\"showCustomer\":false,"
					+ "\"showCashier\":true,"
					+ "\"showTerminal\":false,"
					+ "\"showLineItems\":true,"
					+ "\"showRate\":false,"
					+ "\"showTax\":true,"
					+ "\"showDiscount\":true,"
					+ "\"showTotalSavings\":false,"
					+ "\"showBarcode\":true,"
					+ "\"showQrCode\":false,"
					+ "\"showFooter\":true,"
					+ "\"fontSize\":10,"
					+ "\"customFooterText\":\"Thank You! Visit Again.\""
					+ "}");
			repository.save(inv58);

			// 3. INVOICE - Professional Full Tax Invoice (A4)
			PosPrintTemplate invA4 = new PosPrintTemplate();
			invA4.setTemplateName("Full Tax Invoice (A4 Standard)");
			invA4.setTemplateType("INVOICE");
			invA4.setDescription("Standard A4 sheet corporate tax invoice with full company headers, HSN/SAC codes, CGST/SGST/IGST breakdown, and bank details.");
			invA4.setPaperSize("A4");
			invA4.setPaperWidth(210.0);
			invA4.setPaperHeight(297.0);
			invA4.setOrientation("PORTRAIT");
			invA4.setIsDefault(false);
			invA4.setIsActive(true);
			invA4.setIsSystem(true);
			invA4.setStoreName("SureCRM SuperStore");
			invA4.setTemplateConfig("{"
					+ "\"storeName\":\"SureCRM SuperStore\","
					+ "\"storeAddress\":\"Tech Park, Sector 62, Noida, UP\","
					+ "\"storePhone\":\"+91 98765 43210\","
					+ "\"storeEmail\":\"corp@surecrm.com\","
					+ "\"gstin\":\"07AAAAA0000A1Z5\","
					+ "\"currencySymbol\":\"Rs.\","
					+ "\"showLogo\":true,"
					+ "\"showStoreName\":true,"
					+ "\"showAddress\":true,"
					+ "\"showPhone\":true,"
					+ "\"showGst\":true,"
					+ "\"showCustomer\":true,"
					+ "\"showCashier\":true,"
					+ "\"showTerminal\":true,"
					+ "\"showLineItems\":true,"
					+ "\"showRate\":true,"
					+ "\"showTax\":true,"
					+ "\"showDiscount\":true,"
					+ "\"showTotalSavings\":true,"
					+ "\"showBarcode\":true,"
					+ "\"showQrCode\":true,"
					+ "\"showFooter\":true,"
					+ "\"fontSize\":11,"
					+ "\"customFooterText\":\"Terms & Conditions: Goods once sold will not be taken back without original bill. Subject to local jurisdiction.\""
					+ "}");
			repository.save(invA4);

			// 4. LABEL - Standard Shelf Barcode Label (50x25mm) (Default)
			PosPrintTemplate lbl5025 = new PosPrintTemplate();
			lbl5025.setTemplateName("Standard Barcode Label (50 x 25 mm)");
			lbl5025.setTemplateType("LABEL");
			lbl5025.setDescription("Popular 50x25mm shelf adhesive sticker with store name, bold item title, MRP / sale price, and Code128 barcode.");
			lbl5025.setPaperSize("50x25mm");
			lbl5025.setPaperWidth(50.0);
			lbl5025.setPaperHeight(25.0);
			lbl5025.setOrientation("LANDSCAPE");
			lbl5025.setIsDefault(true);
			lbl5025.setIsActive(true);
			lbl5025.setIsSystem(true);
			lbl5025.setTemplateConfig("{"
					+ "\"showStoreName\":true,"
					+ "\"showItemName\":true,"
					+ "\"showSku\":true,"
					+ "\"showBarcode\":true,"
					+ "\"showQrCode\":false,"
					+ "\"showMrp\":true,"
					+ "\"showSalePrice\":true,"
					+ "\"showTaxInclusive\":true,"
					+ "\"barcodeHeight\":38,"
					+ "\"fontSize\":9"
					+ "}");
			repository.save(lbl5025);

			// 5. LABEL - Compact Jewelry / Price Tag (40x30mm)
			PosPrintTemplate lbl4030 = new PosPrintTemplate();
			lbl4030.setTemplateName("Compact Price Tag (40 x 30 mm)");
			lbl4030.setTemplateType("LABEL");
			lbl4030.setDescription("Compact 40x30mm tag for apparel, accessories, and small goods.");
			lbl4030.setPaperSize("40x30mm");
			lbl4030.setPaperWidth(40.0);
			lbl4030.setPaperHeight(30.0);
			lbl4030.setOrientation("PORTRAIT");
			lbl4030.setIsDefault(false);
			lbl4030.setIsActive(true);
			lbl4030.setIsSystem(true);
			lbl4030.setTemplateConfig("{"
					+ "\"showStoreName\":true,"
					+ "\"showItemName\":true,"
					+ "\"showSku\":true,"
					+ "\"showBarcode\":true,"
					+ "\"showQrCode\":false,"
					+ "\"showMrp\":false,"
					+ "\"showSalePrice\":true,"
					+ "\"showTaxInclusive\":true,"
					+ "\"barcodeHeight\":30,"
					+ "\"fontSize\":8"
					+ "}");
			repository.save(lbl4030);

			// 6. LABEL - Large Supermarket Shelf Edge Tag (60x40mm)
			PosPrintTemplate lbl6040 = new PosPrintTemplate();
			lbl6040.setTemplateName("Supermarket Shelf Edge Tag (60 x 40 mm)");
			lbl6040.setTemplateType("LABEL");
			lbl6040.setDescription("Large 60x40mm shelf edge tag with bold promotional pricing, discount savings callout, unit measure, and high-density barcode.");
			lbl6040.setPaperSize("60x40mm");
			lbl6040.setPaperWidth(60.0);
			lbl6040.setPaperHeight(40.0);
			lbl6040.setOrientation("LANDSCAPE");
			lbl6040.setIsDefault(false);
			lbl6040.setIsActive(true);
			lbl6040.setIsSystem(true);
			lbl6040.setTemplateConfig("{"
					+ "\"showStoreName\":true,"
					+ "\"showItemName\":true,"
					+ "\"showSku\":true,"
					+ "\"showBarcode\":true,"
					+ "\"showQrCode\":true,"
					+ "\"showMrp\":true,"
					+ "\"showSalePrice\":true,"
					+ "\"showTaxInclusive\":true,"
					+ "\"showSavings\":true,"
					+ "\"barcodeHeight\":42,"
					+ "\"fontSize\":10"
					+ "}");
			repository.save(lbl6040);
		} catch (Exception e) {
			System.err.println("Notice: Could not seed POS print templates: " + e.getMessage());
		}
	}
}
