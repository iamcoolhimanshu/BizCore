package com.codewithhimanshu.deals.service;

import com.codewithhimanshu.deals.entity.LeadDealTemplate;
import com.codewithhimanshu.deals.repository.LeadDealTemplateRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Service
public class LeadDealTemplateService {

	@Autowired
	private LeadDealTemplateRepository repository;

	public List<LeadDealTemplate> getAll(String type) {
		if (type != null && !type.trim().isEmpty() && !"ALL".equalsIgnoreCase(type)) {
			return repository.findByTemplateTypeIgnoreCase(type);
		}
		return repository.findAll();
	}

	public List<LeadDealTemplate> getActive(String type) {
		if (type != null && !type.trim().isEmpty() && !"ALL".equalsIgnoreCase(type)) {
			return repository.findByTemplateTypeIgnoreCaseAndIsActiveTrue(type);
		}
		return repository.findByIsActiveTrue();
	}

	public Optional<LeadDealTemplate> getById(Long id) {
		return repository.findById(id);
	}

	public Optional<LeadDealTemplate> getDefault(String type) {
		return repository.findByTemplateTypeIgnoreCaseAndIsDefaultTrue(type);
	}

	public LeadDealTemplate saveOrUpdate(LeadDealTemplate template) {
		if (template.getIsDefault() != null && template.getIsDefault()) {
			// Unset previous default of same type
			repository.findByTemplateTypeIgnoreCaseAndIsDefaultTrue(template.getTemplateType())
					.ifPresent(existingDefault -> {
						if (!existingDefault.getId().equals(template.getId())) {
							existingDefault.setIsDefault(false);
							repository.save(existingDefault);
						}
					});
		}
		return repository.save(template);
	}

	public void delete(Long id) {
		repository.findById(id).ifPresent(tpl -> {
			if (Boolean.TRUE.equals(tpl.getIsSystem())) {
				throw new IllegalStateException("System blueprints cannot be deleted.");
			}
			repository.delete(tpl);
		});
	}

	public void seedDefaultTemplatesIfEmpty() {
		if (repository.count() > 0) return;

		List<LeadDealTemplate> seeds = new ArrayList<>();

		// 1. Lead Welcome & Briefing Blueprint (A4)
		LeadDealTemplate t1 = new LeadDealTemplate();
		t1.setTemplateName("Lead Welcome & Briefing Blueprint (A4)");
		t1.setTemplateType("LEAD");
		t1.setDescription("Executive introduction letter and initial briefing document for newly qualified CRM enterprise leads.");
		t1.setPaperSize("A4");
		t1.setPaperWidth(210.0);
		t1.setPaperHeight(297.0);
		t1.setOrientation("PORTRAIT");
		t1.setIsDefault(true);
		t1.setIsActive(true);
		t1.setIsSystem(true);
		t1.setHeaderTitle("ENTERPRISE CLIENT BRIEFING");
		t1.setSubtitle("SureCRM Enterprise Solutions • Confidential Discovery Document");
		t1.setTagline("Transforming Enterprises with Next-Gen CRM Solutions");
		t1.setPrimaryColor("#1D4ED8");
		t1.setTermsConditions("This document contains proprietary information intended solely for the designated recipient.");
		t1.setFooterNotes("SureCRM Technologies Pvt Ltd • www.surecrm.com • info@surecrm.com");
		t1.setTemplateConfig("{\"showLogo\":true,\"showLeadInfo\":true,\"showCompanyInfo\":true,\"showBant\":true,\"showNotes\":true,\"showSignature\":true}");
		t1.setTemplateContent("<div style=\"font-family: Arial, sans-serif; padding: 24px;\">\n" +
				"  <h2 style=\"color: #1D4ED8; margin-bottom: 4px;\">{{company.name}}</h2>\n" +
				"  <p style=\"color: #64748B; font-size: 13px; margin-top: 0;\">{{company.address}} | Ph: {{company.phone}}</p>\n" +
				"  <hr style=\"border: none; border-top: 1.5px solid #E2E8F0; margin: 16px 0;\" />\n" +
				"  <p><strong>Date:</strong> {{current.date}} | <strong>Ref No:</strong> LD-{{document.ref}}</p>\n" +
				"  <p><strong>To:</strong><br />\n" +
				"  <strong>{{lead.fullName}}</strong><br />\n" +
				"  {{lead.jobTitle}} - {{lead.company}}<br />\n" +
				"  Email: {{lead.email}} | Phone: {{lead.phone}}<br />\n" +
				"  Location: {{lead.address}}</p>\n" +
				"  <h3 style=\"color: #0F172A; border-bottom: 1px solid #CBD5E1; padding-bottom: 6px;\">Executive Summary & Next Steps</h3>\n" +
				"  <p>Dear {{lead.fullName}},</p>\n" +
				"  <p>Thank you for expressing interest in our enterprise platform. We have reviewed your business requirements for <strong>{{lead.company}}</strong> and prepared this preliminary discovery blueprint.</p>\n" +
				"  <p><strong>Lead Status:</strong> {{lead.status}} | <strong>Account Owner:</strong> {{lead.owner}}</p>\n" +
				"  <div style=\"margin-top: 40px;\"><p>Authorized Signatory:<br /><br />__________________________<br /><strong>{{company.name}}</strong></p></div>\n" +
				"</div>");
		seeds.add(t1);

		// 2. Commercial Deal Proposal & Quotation Blueprint (A4)
		LeadDealTemplate t2 = new LeadDealTemplate();
		t2.setTemplateName("Commercial Deal Proposal (A4 Standard)");
		t2.setTemplateType("DEAL");
		t2.setDescription("Comprehensive commercial proposal with line items, milestone payments, and formal agreement terms for closing deals.");
		t2.setPaperSize("A4");
		t2.setPaperWidth(210.0);
		t2.setPaperHeight(297.0);
		t2.setOrientation("PORTRAIT");
		t2.setIsDefault(true);
		t2.setIsActive(true);
		t2.setIsSystem(true);
		t2.setHeaderTitle("COMMERCIAL PROPOSAL & SCOPE BLUEPRINT");
		t2.setSubtitle("Proposal prepared for {{deal.companyName}}");
		t2.setTagline("Engineered for Scalability & Maximum Business Impact");
		t2.setPrimaryColor("#059669");
		t2.setTermsConditions("1. Proposal validity: 30 days from issuance.\n2. Payment milestone: 50% advance upon contract signing, 50% upon delivery.\n3. Taxes applicable as per prevailing statutory GST rules.");
		t2.setFooterNotes("SureCRM Enterprise Solutions • Billing & Accounts: accounts@surecrm.com");
		t2.setTemplateConfig("{\"showLogo\":true,\"showDealInfo\":true,\"showProducts\":true,\"showMilestones\":true,\"showTerms\":true,\"showSignature\":true}");
		t2.setTemplateContent("<div style=\"font-family: Arial, sans-serif; padding: 24px;\">\n" +
				"  <div style=\"display: flex; justify-content: space-between; border-bottom: 2px solid #059669; padding-bottom: 12px;\">\n" +
				"    <div><h2 style=\"color: #059669; margin: 0;\">{{company.name}}</h2><p style=\"margin: 2px 0; color: #64748B; font-size: 12px;\">{{company.address}} | GST: {{company.gstin}}</p></div>\n" +
				"    <div style=\"text-align: right;\"><h3 style=\"margin: 0; color: #0F172A;\">COMMERCIAL PROPOSAL</h3><p style=\"margin: 2px 0; font-size: 12px; color: #64748B;\">Date: {{current.date}}</p></div>\n" +
				"  </div>\n" +
				"  <div style=\"margin: 18px 0; background: #F8FAFC; padding: 12px; border-radius: 8px; border: 1px solid #E2E8F0;\">\n" +
				"    <p style=\"margin: 2px 0;\"><strong>Opportunity:</strong> {{deal.dealName}}</p>\n" +
				"    <p style=\"margin: 2px 0;\"><strong>Client Organization:</strong> {{deal.companyName}} (Contact: {{deal.contactName}})</p>\n" +
				"    <p style=\"margin: 2px 0;\"><strong>Deal Value:</strong> <span style=\"font-size: 16px; color: #059669; font-weight: bold;\">₹ {{deal.amount}}</span> (Stage: {{deal.stage}})</p>\n" +
				"    <p style=\"margin: 2px 0;\"><strong>Billing Address:</strong> {{deal.billingAddress}}</p>\n" +
				"  </div>\n" +
				"  <h4>Terms & Payment Milestones:</h4>\n" +
				"  <p style=\"white-space: pre-line; font-size: 12.5px; color: #334155;\">{{deal.description}}</p>\n" +
				"  <div style=\"display: flex; justify-content: space-between; margin-top: 50px;\">\n" +
				"    <div>__________________________<br /><strong>Accepted by {{deal.companyName}}</strong></div>\n" +
				"    <div>__________________________<br /><strong>Authorized Signatory ({{company.name}})</strong></div>\n" +
				"  </div>\n" +
				"</div>");
		seeds.add(t2);

		// 3. Compact Quotation Slip (A5)
		LeadDealTemplate t3 = new LeadDealTemplate();
		t3.setTemplateName("Compact Deal Quotation Slip (A5)");
		t3.setTemplateType("QUOTATION");
		t3.setDescription("Space-saving A5 format designed for fast on-site quotation handover to clients.");
		t3.setPaperSize("A5");
		t3.setPaperWidth(148.0);
		t3.setPaperHeight(210.0);
		t3.setOrientation("PORTRAIT");
		t3.setIsDefault(false);
		t3.setIsActive(true);
		t3.setIsSystem(true);
		t3.setHeaderTitle("QUOTATION SLIP");
		t3.setSubtitle("Instant Field Estimate");
		t3.setPrimaryColor("#7C3AED");
		t3.setTermsConditions("Prices valid for 15 days.");
		t3.setFooterNotes("Instant CRM Quotation • SureCRM");
		t3.setTemplateConfig("{\"compact\":true,\"showTotal\":true}");
		seeds.add(t3);

		// 4. Last-Mile Thermal Slip (80mm)
		LeadDealTemplate t4 = new LeadDealTemplate();
		t4.setTemplateName("Lead & Deal Visit Handover Slip (80mm Thermal)");
		t4.setTemplateType("LEAD");
		t4.setDescription("80mm thermal paper receipt blueprint for field reps to hand over instant meeting summaries.");
		t4.setPaperSize("80mm");
		t4.setPaperWidth(80.0);
		t4.setPaperHeight(0.0);
		t4.setOrientation("PORTRAIT");
		t4.setIsDefault(false);
		t4.setIsActive(true);
		t4.setIsSystem(true);
		t4.setHeaderTitle("SURECRM FIELD VISIT SLIP");
		t4.setPrimaryColor("#0284C7");
		t4.setTemplateConfig("{\"thermal\":true,\"showQr\":true}");
		seeds.add(t4);

		repository.saveAll(seeds);
	}
}
