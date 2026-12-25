package com.codewithhimanshu.demo.Services;

import com.codewithhimanshu.demo.Repository.DocumentsRepository;
import com.codewithhimanshu.demo.Entity.Documents;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;
import java.util.List;
import java.util.Optional;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
public class DocumentsService {

	@Autowired
	private DocumentsRepository Repository;

	@Autowired
	private AppUserServiceImpl appUserService;

	public Documents save(Documents data) {
		Long accountId = appUserService.getLoggedInUserAccountId();
		if (accountId != null)
			data.setAccountId(accountId);
		Long userId = currentUserId();
		if (data.getId() == null) {
			data.setCreatedBy(userId);
		}
		data.setUpdatedBy(userId);
		return Repository.save(data);
	}

	// Legacy alias
	public Documents Savedata(Documents data) {
		return save(data);
	}

	public List<Documents> getAll() {
		Long accountId = appUserService.getLoggedInUserAccountId();
		return accountId == null ? Repository.findAll() : Repository.findByAccountId(accountId);
	}

	// Legacy alias
	public List<Documents> getdetails() {
		return getAll();
	}

	public Documents getById(Integer id) {
		return Repository.findById(id).orElse(null);
	}

	// Legacy alias
	public Documents getdetailsbyId(Integer id) {
		return getById(id);
	}

	public void delete(Integer id) {
		Repository.deleteById(id);
	}

	public void delete_by_id(Integer id) {
		delete(id);
	}

	public Documents getByPublicToken(String token) {
		return Repository.findByPublicToken(token).orElse(null);
	}

	public Documents update(Documents data, Integer id) {
		Documents old = Repository.findById(id).orElse(null);
		if (old == null)
			return data;
		if (data.getTime_created() != null)
			old.setTime_created(data.getTime_created());
		if (data.getAuthor() != null)
			old.setAuthor(data.getAuthor());
		if (data.getFolder() != null)
			old.setFolder(data.getFolder());
		if (data.getName() != null)
			old.setName(data.getName());
		if (data.getDescription() != null)
			old.setDescription(data.getDescription());
		if (data.getTags() != null)
			old.setTags(data.getTags());
		if (data.getFile_name() != null)
			old.setFile_name(data.getFile_name());
		if (data.getFile_original_name() != null)
			old.setFile_original_name(data.getFile_original_name());
		if (data.getFile_size() != null)
			old.setFile_size(data.getFile_size());
		if (data.getFile_type() != null)
			old.setFile_type(data.getFile_type());
		if (data.getPublicToken() != null)
			old.setPublicToken(data.getPublicToken());
		if (data.getPublicUrlViewMode() != null)
			old.setPublicUrlViewMode(data.getPublicUrlViewMode());
		old.setPublicUrlEnabled(data.getPublicUrlEnabled());
		old.setUpdatedBy(currentUserId());
		return Repository.save(old);
	}

	private Long currentUserId() {
		try {
			return appUserService.getLoggedInUserId();
		} catch (Exception e) {
			return null;
		}
	}
}