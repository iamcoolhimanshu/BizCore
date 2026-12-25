package com.codewithhimanshu.demo.Services;

import com.codewithhimanshu.config.FileUploadProperties;
import com.codewithhimanshu.demo.Entity.LeadAttachment;
import com.codewithhimanshu.demo.Repository.LeadAttachmentRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.io.IOException;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class LeadAttachmentService {

	@Autowired
	private LeadAttachmentRepository repo;

	@Autowired
	private FileUploadProperties fileUploadProperties;

	private static final String LEAD_ATTACHMENTS = "lead-attachments";

	private String getUploadDir(Integer leadId) {
		String dir = fileUploadProperties.getPath(LEAD_ATTACHMENTS) + leadId + "/";
		new File(dir).mkdirs();
		return dir;
	}

	public List<LeadAttachment> getAttachments(Integer leadId) {
		return repo.findByLeadIdOrderByUploadedAtDesc(leadId);
	}

	public LeadAttachment uploadAttachment(Integer leadId, MultipartFile file, String uploadedBy) throws IOException {
		String uploadDir = getUploadDir(leadId);
		String originalName = file.getOriginalFilename();
		String storedName = System.currentTimeMillis() + "_"
				+ (originalName != null ? originalName.replaceAll("[^a-zA-Z0-9._-]", "_") : "file");

		File dest = new File(uploadDir + storedName);
		file.transferTo(dest);

		LeadAttachment att = new LeadAttachment();
		att.setLeadId(leadId);
		att.setFileName(storedName);
		att.setFileOriginalName(originalName);
		att.setFileType(file.getContentType());
		att.setFileSize(file.getSize());
		att.setFilePath(dest.getAbsolutePath());
		att.setUploadedBy(uploadedBy != null ? uploadedBy : "System");
		att.setUploadedAt(LocalDateTime.now());
		return repo.save(att);
	}

	public LeadAttachment getById(Long id) {
		return repo.findById(id).orElse(null);
	}

	public LeadAttachment getAttachmentByFileName(String fileName) {
		return repo.findByFileName(fileName).orElseThrow(() -> new RuntimeException("File not found: " + fileName));
	}

	public void deleteAttachment(Integer leadId, Long attachId) {
		repo.findById(attachId).ifPresent(a -> {
			if (a.getLeadId().equals(leadId)) {
				if (a.getFilePath() != null)
					new File(a.getFilePath()).delete();
				repo.delete(a);
			}
		});
	}
}