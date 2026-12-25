package com.codewithhimanshu.templates.service;

import com.codewithhimanshu.config.FileUploadProperties;
import com.codewithhimanshu.templates.entity.EmailTemplate;
import com.codewithhimanshu.templates.repository.EmailTemplateRepository;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.io.File;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class EmailTemplateService {

	@Autowired
	private EmailTemplateRepository repo;

	@Autowired
	private AppUserServiceImpl appUserService;

	@Autowired
	private FileUploadProperties fileUploadProperties;

	private Long currentAccountId() {
		return appUserService.getLoggedInUserAccountId();
	}

	public List<EmailTemplate> getAll() {
		Long accountId = currentAccountId();
		if (accountId == null)
			return repo.findAllByOrderByCreatedAtDesc();
		return repo.findByAccountIdOrderByCreatedAtDesc(accountId);
	}

	public List<EmailTemplate> getFavorites() {
		Long accountId = currentAccountId();
		if (accountId == null)
			return repo.findByIsFavoriteTrue();
		return repo.findByAccountIdAndIsFavoriteTrue(accountId);
	}

	public List<EmailTemplate> getByCreatedBy(String user) {
		return repo.findByCreatedBy(user);
	}

	public List<EmailTemplate> getPublic() {
		Long accountId = currentAccountId();
		if (accountId == null)
			return repo.findByIsPublicTrue();
		return repo.findByAccountIdAndIsPublicTrue(accountId);
	}

	public List<EmailTemplate> getShared() {
		Long accountId = currentAccountId();
		if (accountId == null)
			return repo.findByIsSharedTrue();
		return repo.findByAccountIdAndIsSharedTrue(accountId);
	}

	public List<EmailTemplate> getByModule(String module) {
		Long accountId = currentAccountId();
		if (accountId == null)
			return repo.findByModule(module);
		return repo.findByAccountIdAndModule(accountId, module);
	}

	public List<EmailTemplate> getByType(String type) {
		Long accountId = currentAccountId();
		if (accountId == null)
			return repo.findByTemplateType(type);
		return repo.findByAccountIdAndTemplateType(accountId, type);
	}

	public List<EmailTemplate> search(String name) {
		Long accountId = currentAccountId();
		if (accountId == null)
			return repo.findByTemplateNameContainingIgnoreCase(name);
		return repo.findByAccountIdAndTemplateNameContainingIgnoreCase(accountId, name);
	}

	public EmailTemplate getById(Long id) {
		return repo.findById(id).orElseThrow(() -> new RuntimeException("Template not found: " + id));
	}

	public EmailTemplate create(EmailTemplate template) {
		Long accountId = currentAccountId();
		if (accountId != null) {
			template.setAccountId(accountId);
		}
		if (template.getStatus() == null || template.getStatus().isBlank()) {
			template.setStatus("ACTIVE");
		}
		if (template.getVersion() == null || template.getVersion().isBlank()) {
			template.setVersion("1.0");
		}
		syncTemplateFileToDisk(template);
		return repo.save(template);
	}

	public EmailTemplate update(Long id, EmailTemplate updated) {
		EmailTemplate existing = getById(id);
		existing.setTemplateName(updated.getTemplateName());
		existing.setSubject(updated.getSubject());
		existing.setBody(updated.getBody());
		existing.setModule(updated.getModule());
		existing.setTemplateType(updated.getTemplateType());
		existing.setModifiedBy(updated.getModifiedBy());
		existing.setFavorite(updated.isFavorite());
		existing.setPublic(updated.isPublic());
		existing.setShared(updated.isShared());
		existing.setDescription(updated.getDescription());
		existing.setTags(updated.getTags());
		if (updated.getFormat() != null)
			existing.setFormat(updated.getFormat());
		if (updated.getVersion() != null)
			existing.setVersion(updated.getVersion());
		if (updated.getStatus() != null)
			existing.setStatus(updated.getStatus());
		if (updated.getCategory() != null)
			existing.setCategory(updated.getCategory());
		if (updated.getCompatibleEntity() != null)
			existing.setCompatibleEntity(updated.getCompatibleEntity());
		if (updated.getFileName() != null)
			existing.setFileName(updated.getFileName());
		if (updated.getFileSize() != null)
			existing.setFileSize(updated.getFileSize());
		if (updated.getFilePath() != null)
			existing.setFilePath(updated.getFilePath());
		if (updated.getEmailTo() != null)
			existing.setEmailTo(updated.getEmailTo());
		if (updated.getEmailCc() != null)
			existing.setEmailCc(updated.getEmailCc());
		if (updated.getEmailBcc() != null)
			existing.setEmailBcc(updated.getEmailBcc());
		if (updated.getAttachments() != null)
			existing.setAttachments(updated.getAttachments());
		if (updated.getWhatsappMediaUrl() != null)
			existing.setWhatsappMediaUrl(updated.getWhatsappMediaUrl());
		if (updated.getWhatsappButtons() != null)
			existing.setWhatsappButtons(updated.getWhatsappButtons());
		if (updated.getMarketingText() != null)
			existing.setMarketingText(updated.getMarketingText());
		existing.setUpdatedAt(LocalDateTime.now());
		syncTemplateFileToDisk(existing);
		return repo.save(existing);
	}

	public EmailTemplate toggleFavorite(Long id) {
		EmailTemplate t = getById(id);
		t.setFavorite(!t.isFavorite());
		return repo.save(t);
	}

	public void recordUsage(Long id) {
		repo.findById(id).ifPresent(t -> {
			t.setSendCount(t.getSendCount() + 1);
			t.setLastUsed(LocalDateTime.now());
			repo.save(t);
		});
	}

	public void delete(Long id) {
		repo.deleteById(id);
	}

	public void syncTemplateFileToDisk(EmailTemplate template) {
		try {
			if (template.getBody() != null && !template.getBody().isBlank()) {
				String dir = fileUploadProperties.getTemplatesPath();
				String fileName = template.getFileName();
				if (fileName == null || fileName.isBlank()) {
					String ext = template.getFormat() != null ? template.getFormat().toLowerCase() : "html";
					fileName = (template.getTemplateName() != null ? template.getTemplateName().toLowerCase().replaceAll("[^a-zA-Z0-9._-]", "_") : "template") + "." + ext;
					template.setFileName(fileName);
				}
				File targetFile = new File(dir, fileName);
				Files.write(targetFile.toPath(), template.getBody().getBytes(StandardCharsets.UTF_8));
				template.setFilePath("/uploads/" + FileUploadProperties.TEMPLATES + "/" + fileName);
				
				long len = targetFile.length();
				template.setFileSize(len > 1024 ? (len / 1024) + " KB" : len + " B");
			}
		} catch (Exception e) {
			System.err.println("Could not sync template file to resources/uploads/templates: " + e.getMessage());
		}
	}

	public EmailTemplate seedDefaultLeadErpReport() {
		EmailTemplate t = new EmailTemplate();
		t.setTemplateName("Lead ERP Report");
		t.setCategory("ERP Templates");
		t.setTemplateType("ERP_REPORT");
		t.setModule("Enterprise Sales");
		t.setCompatibleEntity("Leads");
		t.setFormat("HTML");
		t.setVersion("1.0");
		t.setStatus("ACTIVE");
		t.setDescription("Standard Enterprise Sales Lead ERP Summary & Detail Report layout with KPI metrics and tabular data.");
		t.setTags("erp, leads, enterprise, report");
		t.setCreatedBy("Admin");
		t.setModifiedBy("Admin");
		t.setFileName("lead_erp_report.html");

		String sampleHtml = "<!DOCTYPE html>\n" +
				"<html>\n" +
				"<head>\n" +
				"  <meta charset='utf-8'/>\n" +
				"  <style>\n" +
				"    body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; margin: 0; padding: 24px; color: #1E293B; background: #FFF; }\n" +
				"    .erp-header { border-bottom: 3px solid #1652CC; padding-bottom: 16px; margin-bottom: 24px; display: flex; justify-content: space-between; align-items: flex-end; }\n" +
				"    .company-title { font-size: 22px; font-weight: 800; color: #0F172A; text-transform: uppercase; letter-spacing: 0.5px; }\n" +
				"    .report-title { font-size: 16px; font-weight: 700; color: #1652CC; margin-top: 4px; }\n" +
				"    .meta-box { font-size: 12px; color: #64748B; text-align: right; line-height: 1.5; }\n" +
				"    .kpi-container { display: flex; gap: 16px; margin-bottom: 24px; }\n" +
				"    .kpi-card { flex: 1; padding: 12px 16px; background: #F8FAFC; border: 1px solid #E2E8F0; border-radius: 8px; }\n" +
				"    .kpi-label { font-size: 11px; font-weight: 700; color: #64748B; text-transform: uppercase; }\n" +
				"    .kpi-val { font-size: 20px; font-weight: 800; color: #0F172A; margin-top: 4px; }\n" +
				"    table.erp-table { width: 100%; border-collapse: collapse; margin-top: 10px; font-size: 12px; }\n" +
				"    table.erp-table th { background: #F1F5F9; color: #334155; font-weight: 700; text-align: left; padding: 10px 12px; border-bottom: 2px solid #CBD5E1; text-transform: uppercase; font-size: 11px; }\n" +
				"    table.erp-table td { padding: 9px 12px; border-bottom: 1px solid #E2E8F0; vertical-align: middle; }\n" +
				"    table.erp-table tr:nth-child(even) { background: #FAFAFA; }\n" +
				"    .badge { display: inline-block; padding: 2px 8px; border-radius: 12px; font-size: 10.5px; font-weight: 700; }\n" +
				"    .badge-status { background: #DBEAFE; color: #1E40AF; }\n" +
				"    .badge-score { background: #DCFCE7; color: #15803D; }\n" +
				"    .erp-footer { margin-top: 32px; border-top: 1px solid #E2E8F0; padding-top: 12px; font-size: 11px; color: #94A3B8; display: flex; justify-content: space-between; }\n" +
				"  </style>\n" +
				"</head>\n" +
				"<body>\n" +
				"  <div class='erp-header'>\n" +
				"    <div>\n" +
				"      <div class='company-title'>{{company.name}}</div>\n" +
				"      <div class='report-title'>{{report.name}}</div>\n" +
				"    </div>\n" +
				"    <div class='meta-box'>\n" +
				"      <div><strong>Generated:</strong> {{report.generatedDate}}</div>\n" +
				"      <div><strong>Generated By:</strong> {{currentUser.name}}</div>\n" +
				"      <div><strong>Total Records:</strong> {{total.records}}</div>\n" +
				"    </div>\n" +
				"  </div>\n" +
				"\n" +
				"  <div class='kpi-container'>\n" +
				"    <div class='kpi-card'>\n" +
				"      <div class='kpi-label'>Total Leads</div>\n" +
				"      <div class='kpi-val'>{{total.records}}</div>\n" +
				"    </div>\n" +
				"    <div class='kpi-card'>\n" +
				"      <div class='kpi-label'>Module</div>\n" +
				"      <div class='kpi-val'>Enterprise Sales</div>\n" +
				"    </div>\n" +
				"    <div class='kpi-card'>\n" +
				"      <div class='kpi-label'>Template Version</div>\n" +
				"      <div class='kpi-val'>v1.0 ERP</div>\n" +
				"    </div>\n" +
				"  </div>\n" +
				"\n" +
				"  <table class='erp-table'>\n" +
				"    <thead>\n" +
				"      <tr>\n" +
				"        <th style='width:35px'>#</th>\n" +
				"        <th>Lead Name</th>\n" +
				"        <th>Company</th>\n" +
				"        <th>Email</th>\n" +
				"        <th>Phone</th>\n" +
				"        <th>Status</th>\n" +
				"        <th>Score</th>\n" +
				"        <th>Source</th>\n" +
				"        <th>Owner</th>\n" +
				"        <th>Created Date</th>\n" +
				"      </tr>\n" +
				"    </thead>\n" +
				"    <tbody>\n" +
				"      <!-- ROWS_PLACEHOLDER -->\n" +
				"      <tr>\n" +
				"        <td>{{row.index}}</td>\n" +
				"        <td><strong>{{lead.name}}</strong></td>\n" +
				"        <td>{{lead.company}}</td>\n" +
				"        <td>{{lead.email}}</td>\n" +
				"        <td>{{lead.phone}}</td>\n" +
				"        <td><span class='badge badge-status'>{{lead.status}}</span></td>\n" +
				"        <td><span class='badge badge-score'>{{lead.leadScore}}</span></td>\n" +
				"        <td>{{lead.source}}</td>\n" +
				"        <td>{{lead.owner}}</td>\n" +
				"        <td>{{lead.createdDate}}</td>\n" +
				"      </tr>\n" +
				"      <!-- /ROWS_PLACEHOLDER -->\n" +
				"    </tbody>\n" +
				"  </table>\n" +
				"\n" +
				"  <div class='erp-footer'>\n" +
				"    <span>SureCRM ERP Engine • Enterprise Business Reporting</span>\n" +
				"    <span>Confidential - For Internal Use Only • Page 1 of 1</span>\n" +
				"  </div>\n" +
				"</body>\n" +
				"</html>";
		t.setBody(sampleHtml);
		syncTemplateFileToDisk(t);
		return repo.save(t);
	}
}