package com.codewithhimanshu.DocumentSequence.service;

import com.codewithhimanshu.DocumentSequence.entity.DocumentSequence_t;
import com.codewithhimanshu.DocumentSequence.repository.DocumentSequence_Repository;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

@Service
public class DocumentSequence_Service {

	@Autowired
	private DocumentSequence_Repository repository;
	@Autowired
	private AppUserServiceImpl appUserService;

	public List<DocumentSequence_t> getAll() {
		Long accountId = appUserService.getLoggedInUserAccountId();
		if (accountId == null)
			return repository.findAll();
		return repository.findByAccountId(accountId);
	}

	public DocumentSequence_t getById(Long id) {
		return repository.findById(id)
				.orElseThrow(() -> new RuntimeException("Document Sequence not found with id: " + id));
	}

	public DocumentSequence_t create(DocumentSequence_t entity) {
		Long accountId = appUserService.getLoggedInUserAccountId();

		boolean alreadyExists;
		if (accountId != null) {
			alreadyExists = repository.existsBySequenceCodeAndAccountId(entity.getSequenceCode(), accountId);
		} else {
			alreadyExists = repository.existsBySequenceCodeAndAccountIdIsNull(entity.getSequenceCode());
		}

		if (alreadyExists) {
			throw new RuntimeException("Sequence code '" + entity.getSequenceCode() + "' already exists");
		}

		entity.setCurrentNo(entity.getStartingNo());
		if (accountId != null)
			entity.setAccountId(accountId);
		return repository.save(entity);
	}

	public DocumentSequence_t update(Long id, DocumentSequence_t updated) {
		DocumentSequence_t existing = getById(id);
		existing.setSequenceName(updated.getSequenceName());
		existing.setPrefix(updated.getPrefix());
		existing.setSuffix(updated.getSuffix());
		existing.setSeparator(updated.getSeparator());
		existing.setSequenceSize(updated.getSequenceSize());
		existing.setDemonstration(updated.getDemonstration());
		existing.setDescription(updated.getDescription());
		existing.setUpdatedBy(updated.getUpdatedBy());
		return repository.save(existing);
	}

	public void delete(Long id) {
		repository.delete(getById(id));
	}

	public DocumentSequence_t reset(Long id) {
		DocumentSequence_t seq = getById(id);
		seq.setCurrentNo(seq.getStartingNo());
		return repository.save(seq);
	}

	@Transactional
	public String generateNext(String sequenceCode) {
		Long accountId = appUserService.getLoggedInUserAccountId();

		DocumentSequence_t seq = null;
		if (accountId != null) {
			seq = repository.findBySequenceCodeAndAccountId(sequenceCode, accountId).orElse(null);
		}
		if (seq == null) {
			seq = repository.findBySequenceCode(sequenceCode).orElse(null);
		}
		if (seq == null) {
			seq = new DocumentSequence_t();
			seq.setSequenceCode(sequenceCode);
			seq.setSequenceName(sequenceCode + " Sequence");
			seq.setPrefix(sequenceCode + "-");
			seq.setStartingNo(1L);
			seq.setCurrentNo(1L);
			seq.setSequenceSize(6);
			seq.setSeparator("");
			if (accountId != null) {
				seq.setAccountId(accountId);
			}
			seq = repository.save(seq);
		}

		long number = seq.getCurrentNo();
		String formatted = String.format("%0" + seq.getSequenceSize() + "d", number);
		String separator = seq.getSeparator() != null ? seq.getSeparator() : "";

		StringBuilder result = new StringBuilder();
		if (seq.getPrefix() != null && !seq.getPrefix().trim().isEmpty()) {
			result.append(seq.getPrefix()).append(separator);
		}
		result.append(formatted);
		if (seq.getSuffix() != null && !seq.getSuffix().trim().isEmpty()) {
			result.append(separator).append(seq.getSuffix());
		}

		seq.setCurrentNo(number + 1);
		repository.save(seq);

		return result.toString();
	}
}