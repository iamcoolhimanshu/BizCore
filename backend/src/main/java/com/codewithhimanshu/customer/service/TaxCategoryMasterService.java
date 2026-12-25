package com.codewithhimanshu.customer.service;

import com.codewithhimanshu.customer.entity.TaxCategoryMaster;
import com.codewithhimanshu.customer.repository.TaxCategoryMasterRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import javax.annotation.PostConstruct;
import java.util.ArrayList;
import java.util.List;

@Service
public class TaxCategoryMasterService {

    @Autowired
    private TaxCategoryMasterRepository repository;

    @PostConstruct
    @Transactional
    public void initializeStandardTaxCategories() {
        if (repository.count() > 0) {
            return;
        }
        List<TaxCategoryMaster> defaults = new ArrayList<>();

        // India (GST) Categories
        defaults.add(build("REGULAR", "Regular", "IN", "India", true, "Standard GST registered taxpayer", 1));
        defaults.add(build("COMPOSITION", "Composition", "IN", "India", true, "GST Composition Scheme taxpayer", 2));
        defaults.add(build("SEZ", "SEZ", "IN", "India", true, "Special Economic Zone unit or developer", 3));
        defaults.add(build("CASUAL", "Casual Taxable Person", "IN", "India", true, "Occasional taxable supplies under GST", 4));
        defaults.add(build("NON_RESIDENT", "Non-Resident Taxable Person", "IN", "India", true, "Non-resident foreign taxable supplier", 5));
        defaults.add(build("ISD", "ISD", "IN", "India", true, "Input Service Distributor", 6));
        defaults.add(build("GOVT_PSU", "Government/PSU", "IN", "India", true, "Government body, department, or PSU", 7));
        defaults.add(build("UNREGISTERED", "Unregistered", "IN", "India", false, "Unregistered business or consumer (GSTIN optional)", 8));
        defaults.add(build("EXEMPT", "Exempt/Not Applicable", "IN", "India", false, "Tax-exempt or GST not applicable (GSTIN optional)", 9));

        // Global / International Categories
        defaults.add(build("REGULAR", "Regular", "GLOBAL", "Global", true, "Standard VAT/GST registered taxpayer", 1));
        defaults.add(build("SEZ", "SEZ", "GLOBAL", "Global", true, "Special Economic Zone / Free Trade Zone entity", 2));
        defaults.add(build("NON_RESIDENT", "Non-Resident Taxable Person", "GLOBAL", "Global", true, "Foreign / non-resident taxable entity", 3));
        defaults.add(build("GOVT_PSU", "Government/PSU", "GLOBAL", "Global", true, "Government department or public sector entity", 4));
        defaults.add(build("UNREGISTERED", "Unregistered", "GLOBAL", "Global", false, "Unregistered entity (Tax ID optional)", 5));
        defaults.add(build("EXEMPT", "Exempt/Not Applicable", "GLOBAL", "Global", false, "Tax-exempt or not applicable (Tax ID optional)", 6));

        repository.saveAll(defaults);
    }

    private TaxCategoryMaster build(
            String code,
            String name,
            String countryCode,
            String countryName,
            boolean taxNumberRequired,
            String description,
            int order
    ) {
        TaxCategoryMaster item = new TaxCategoryMaster();
        item.setCategoryCode(code);
        item.setCategoryName(name);
        item.setCountryCode(countryCode);
        item.setCountryName(countryName);
        item.setTaxNumberRequired(taxNumberRequired);
        item.setDescription(description);
        item.setDisplayOrder(order);
        item.setActive(true);
        return item;
    }

    public List<TaxCategoryMaster> getCategoriesForCountry(String country) {
        if (country == null || country.trim().isEmpty()) {
            return repository.findByActiveTrueOrderByDisplayOrderAscIdAsc();
        }
        String trimmed = country.trim();
        List<TaxCategoryMaster> byName = repository.findByCountryNameIgnoreCaseAndActiveTrueOrderByDisplayOrderAscIdAsc(trimmed);
        if (!byName.isEmpty()) {
            return byName;
        }
        List<TaxCategoryMaster> byCode = repository.findByCountryCodeIgnoreCaseAndActiveTrueOrderByDisplayOrderAscIdAsc(trimmed);
        if (!byCode.isEmpty()) {
            return byCode;
        }
        return repository.findByCountryCodeIgnoreCaseAndActiveTrueOrderByDisplayOrderAscIdAsc("GLOBAL");
    }

    public List<TaxCategoryMaster> getAll() {
        return repository.findAll();
    }

    @Transactional
    public TaxCategoryMaster create(TaxCategoryMaster payload) {
        if (payload.getCategoryCode() != null) {
            payload.setCategoryCode(payload.getCategoryCode().trim().toUpperCase().replaceAll("\\s+", "_"));
        }
        if (payload.getCountryCode() == null || payload.getCountryCode().isBlank()) {
            payload.setCountryCode("GLOBAL");
        }
        if (payload.getCountryName() == null || payload.getCountryName().isBlank()) {
            payload.setCountryName("Global");
        }
        return repository.save(payload);
    }

    @Transactional
    public TaxCategoryMaster update(Long id, TaxCategoryMaster payload) {
        TaxCategoryMaster existing = repository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Tax category not found: " + id));
        if (payload.getCategoryCode() != null && !payload.getCategoryCode().isBlank()) {
            existing.setCategoryCode(payload.getCategoryCode().trim().toUpperCase().replaceAll("\\s+", "_"));
        }
        if (payload.getCategoryName() != null) existing.setCategoryName(payload.getCategoryName().trim());
        if (payload.getCountryCode() != null) existing.setCountryCode(payload.getCountryCode().trim());
        if (payload.getCountryName() != null) existing.setCountryName(payload.getCountryName().trim());
        if (payload.getTaxNumberRequired() != null) existing.setTaxNumberRequired(payload.getTaxNumberRequired());
        if (payload.getDescription() != null) existing.setDescription(payload.getDescription());
        if (payload.getDisplayOrder() != null) existing.setDisplayOrder(payload.getDisplayOrder());
        if (payload.getActive() != null) existing.setActive(payload.getActive());
        return repository.save(existing);
    }

    @Transactional
    public void delete(Long id) {
        repository.deleteById(id);
    }
}
