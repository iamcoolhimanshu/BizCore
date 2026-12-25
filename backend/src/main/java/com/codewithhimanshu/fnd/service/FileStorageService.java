package com.codewithhimanshu.fnd.service;

import java.io.File;
import java.io.FileInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;

import org.apache.commons.io.FilenameUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import com.codewithhimanshu.config.FileUploadProperties;
import com.codewithhimanshu.exceptions.StorageException;
import com.codewithhimanshu.users.entity1.AppUser;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;

import lombok.extern.slf4j.Slf4j;

@Slf4j
@Service
public class FileStorageService {

	@Autowired
	private AppUserServiceImpl userService;

	@Autowired
	private FileUploadProperties fileUploadProperties;

	public String uploadProfilePicture(MultipartFile file, String location) {
		if (file.isEmpty()) {
			throw new StorageException("Failed to store empty file");
		}
		try {
			AppUser user = userService.getLoggedInUser();
			String userId = String.valueOf(user.getUserId());
			String fileName = file.getOriginalFilename();

			String ext = fileName.substring(fileName.lastIndexOf("."));
			String newName = "profile-pic-" + userId + ext;

			// CHANGED: central upload path
			String savePath = fileUploadProperties.getProfilePicturesPath() + newName;
			File dest = new File(savePath);

			try (InputStream is = file.getInputStream()) {
				Files.copy(is, dest.toPath(), StandardCopyOption.REPLACE_EXISTING);
			}

			log.info("Profile picture saved: {}", dest.getAbsolutePath());
			return newName;

		} catch (IOException e) {
			log.error("Failed to store profile picture: {}", file.getName(), e);
			throw new StorageException("Failed to store file ", e);
		}
	}

	/** Generic file upload — used by code extractor etc. */
	public void uploadFile(MultipartFile file, String location) {
		if (file.isEmpty()) {
			throw new StorageException("Failed to store empty file");
		}
		try {
			String fileName = file.getOriginalFilename();
			InputStream is = file.getInputStream();
			Files.copy(is, Paths.get(location + fileName), StandardCopyOption.REPLACE_EXISTING);
		} catch (IOException e) {
			log.debug("Failed to store file: {}", file.getName(), e);
			throw new StorageException("Failed to store file", e);
		}
	}
}
