package com.codewithhimanshu.pos.entity;

import com.codewithhimanshu.demo.Entity.Extension;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import lombok.Data;
import lombok.EqualsAndHashCode;

import javax.persistence.*;

@Entity
@Table(name = "pos_app_release")
@Data
@EqualsAndHashCode(callSuper = false)
@JsonIgnoreProperties(ignoreUnknown = true)
public class PosAppRelease extends Extension {
	private static final long serialVersionUID = 1L;

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@Column(name = "pos_app_config_id", nullable = false)
	private Long posAppConfigId;

	@Column(name = "version_name", length = 50)
	private String versionName = "1.0.0";

	@Column(name = "version_code")
	private Integer versionCode = 1;

	@Column(name = "apk_url", columnDefinition = "TEXT")
	private String apkUrl;

	@Column(name = "release_notes", columnDefinition = "TEXT")
	private String releaseNotes;

	@Column(name = "file_size", length = 50)
	private String fileSize;

	@Column(name = "status", length = 30)
	private String status = "SUCCESSFUL"; // SUCCESSFUL, FAILED, ARCHIVED, REVOKED

	@Column(name = "app_name", length = 150)
	private String appName;

	@Column(name = "app_code", length = 80)
	private String appCode;

	@Column(name = "company_name", length = 150)
	private String companyName;

	@Column(name = "shop_id")
	private Long shopId;

	@Column(name = "shop_name", length = 150)
	private String shopName;

	@Column(name = "package_id", length = 150)
	private String packageId;

	@Column(name = "logo_url", columnDefinition = "TEXT")
	private String logoUrl;

	@Column(name = "sha256_checksum", length = 100)
	private String sha256Checksum;

	@Column(name = "build_log", columnDefinition = "TEXT")
	private String buildLog;

	@Column(name = "share_token", length = 100)
	private String shareToken;

	@Column(name = "is_base_apk")
	private Boolean isBaseApk = false;

	@Column(name = "is_live")
	private Boolean isLive = true;

	@Column(name = "is_revoked")
	private Boolean isRevoked = false;

	@Column(name = "download_count")
	private Integer downloadCount = 0;

	@Column(name = "build_date", length = 50)
	private String buildDate;

	@Column(name = "primary_color", length = 30)
	private String primaryColor;

	@Column(name = "secondary_color", length = 30)
	private String secondaryColor;
}
