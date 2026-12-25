package com.codewithhimanshu.pos.entity;

import com.codewithhimanshu.demo.Entity.Extension;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import lombok.Data;
import lombok.EqualsAndHashCode;

import javax.persistence.*;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "pos_app_config")
@Data
@EqualsAndHashCode(callSuper = false)
@JsonIgnoreProperties(ignoreUnknown = true)
public class PosAppConfig extends Extension {
	private static final long serialVersionUID = 1L;

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@Column(name = "app_name", nullable = false, length = 150)
	private String appName = "SureCRM POS Terminal";

	@Column(name = "app_code", unique = true, nullable = false, length = 60)
	private String appCode;

	@Column(name = "company_id")
	private Long companyId;

	@Column(name = "company_name", length = 150)
	private String companyName = "SureCRM Enterprise Solutions";

	@Column(name = "shop_id")
	private Long shopId;

	@Column(name = "shop_name", length = 150)
	private String shopName;

	@Column(name = "shop_code", length = 60)
	private String shopCode;

	@Column(name = "package_id", nullable = false, length = 150)
	private String packageId = "com.surecrm.pos";

	@Column(name = "logo_url", columnDefinition = "TEXT")
	private String logoUrl;

	@Column(name = "splash_logo_url", columnDefinition = "TEXT")
	private String splashLogoUrl;

	@Column(name = "primary_color", length = 30)
	private String primaryColor = "#4F46E5";

	@Column(name = "secondary_color", length = 30)
	private String secondaryColor = "#4338CA";

	@Column(name = "accent_color", length = 30)
	private String accentColor = "#06B6D4";

	@Column(name = "background_color", length = 30)
	private String backgroundColor = "#F8FAFC";

	@Column(name = "welcome_title", length = 200)
	private String welcomeTitle = "Welcome to SureCRM POS";

	@Column(name = "welcome_subtitle", length = 300)
	private String welcomeSubtitle = "High performance enterprise Point of Sale & Billing Terminal";

	@Column(name = "app_version", length = 30)
	private String appVersion = "1.0.0";

	@Column(name = "build_number")
	private Integer buildNumber = 1;

	@Column(name = "build_status", length = 30)
	private String buildStatus = "READY"; // READY, QUEUED, BUILDING, SUCCESSFUL, FAILED

	@Column(name = "apk_download_url", columnDefinition = "TEXT")
	private String apkDownloadUrl;

	@Column(name = "apk_file_size", length = 50)
	private String apkFileSize;

	@Column(name = "build_log", columnDefinition = "TEXT")
	private String buildLog;

	@Column(name = "last_built_at")
	private String lastBuiltAt;

	@Transient
	private List<PosAppRelease> releases = new ArrayList<>();
}
