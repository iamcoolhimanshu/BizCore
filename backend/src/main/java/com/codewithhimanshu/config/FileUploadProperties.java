package com.codewithhimanshu.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import javax.annotation.PostConstruct;
import java.io.File;

@Component
public class FileUploadProperties {

	@Value("${projectPath}")
	private String projectPath;

	public static final String PROFILE_PICTURES = "profile-pictures";
	public static final String DOCUMENTS = "documents";
	public static final String PRODUCTS = "products";
	public static final String DEAL_ATTACHMENTS = "deal-attachments";
	public static final String BULK = "bulk";
	public static final String DELIVERY_PROOF = "delivery-proof";
	public static final String DEALER_DOCUMENTS = "dealer-documents";
	public static final String FSA_VISIT_PHOTOS = "fsa-visit-photos";
	public static final String FSA_SIGNATURES = "fsa-signatures";
	public static final String FSA_OUTLET_PHOTOS = "fsa-outlet-photos";
	public static final String FSA_OWNER_PHOTOS = "fsa-owner-photos";
	public static final String EMPLOYEE_PHOTOS = "employee-photos";
	public static final String RESUMES = "resumes";
	public static final String JOINING_LETTERS = "joining-letters";
	public static final String PM_DRAWINGS = "drawings";
	public static final String PM_DOCUMENTS = "project-documents";
	public static final String PM_SURVEYS = "surveys";
	public static final String PM_RFIS = "rfis";
	public static final String PM_DPRS = "dprs";
	public static final String PM_SNAGS = "snags";
	public static final String WARRANTY_EVIDENCE = "warranty-evidence";
	public static final String TEMPLATES = "templates";
	public static final String TMS_CLAIMS = "tms-claims";
	public static final String TMS_PODS = "tms-pods";
	public static final String TMS_DOCUMENTS = "tms-documents";
	public static final String GRC_EVIDENCE = "grc-evidence";
	public static final String GRC_POLICIES = "grc-policies";
	public static final String GRC_CHALLANS = "statutory-challans";
	public static final String GRC_DOCUMENTS = "grc-documents";
	public static final String CLM_DOCUMENTS = "clm-documents";
	public static final String CLM_CONTRACTS = "clm-contracts";
	public static final String CLM_EVIDENCE = "clm-evidence";
	public static final String CUSTOMER_PHOTOS = "customer-photos";
	public static final String SERVICE_CUSTOMER_PRODUCTS = "service-customer-products";
	public static final String APK_RELEASES = "apk-releases";
	public static final String APP_BRANDING = "app-branding";
	public static final String SERVICE_ENGINEER_DOCS = "service-engineer-docs";
	public static final String DELIVERY_BOY_DOCS = "delivery-boy-docs";
	public static final String VAN_DOCUMENTS = "van-documents";
	public static final String FRANCHISE_DOCUMENTS = "franchise-documents";
	public static final String DATA_EXCHANGE_IMPORTS = "data-exchange-imports";
	public static final String DATA_EXCHANGE_EXPORTS = "data-exchange-exports";
	public static final String DATA_EXCHANGE_ERRORS = "data-exchange-errors";

	public String getUploadRoot() {
		String base = projectPath;
		if (base == null || base.trim().isEmpty() || base.contains("@project.basedir@")) {
			base = System.getProperty("user.dir");
		}
		File root = new File(base, "src/main/resources/uploads");
		if (!root.exists()) {
			File sub = new File(base, "backend/src/main/resources/uploads");
			if (sub.exists() || new File(base, "backend").exists()) {
				root = sub;
			}
		}
		if (!root.exists()) {
			root.mkdirs();
		}
		return root.getAbsolutePath() + File.separator;
	}

	public String getTemplatesPath() {
		return getPath(TEMPLATES);
	}

	public String getProjectPathRoot() {
		String base = projectPath;
		if (base == null || base.trim().isEmpty() || base.contains("@project.basedir@")) {
			base = System.getProperty("user.dir");
		}
		File root = new File(base, "src/main/resources");
		if (!root.exists()) {
			File sub = new File(base, "backend/src/main/resources");
			if (sub.exists() || new File(base, "backend").exists()) {
				root = sub;
			}
		}
		return root.getAbsolutePath();
	}

	public String getPath(String subFolder) {
		File dir = new File(getUploadRoot(), subFolder);
		if (!dir.exists()) {
			dir.mkdirs();
		}
		return dir.getAbsolutePath() + File.separator;
	}

	public String getProfilePicturesPath() {
		return getPath(PROFILE_PICTURES);
	}

	public String getDocumentsPath() {
		return getPath(DOCUMENTS);
	}

	public String getProductsPath() {
		return getPath(PRODUCTS);
	}

	public String getDealAttachmentsPath() {
		return getPath(DEAL_ATTACHMENTS);
	}

	public String getBulkPath() {
		return getPath(BULK);
	}

	public String getDeliveryProofPath() {
		return getPath(DELIVERY_PROOF);
	}

	public String getDealerDocumentsPath() {
		return getPath(DEALER_DOCUMENTS);
	}

	public String getFsaVisitPhotosPath() {
		return getPath(FSA_VISIT_PHOTOS);
	}

	public String getFsaSignaturesPath() {
		return getPath(FSA_SIGNATURES);
	}

	public String getFsaOutletPhotosPath() {
		return getPath(FSA_OUTLET_PHOTOS);
	}

	public String getFsaOwnerPhotosPath() {
		return getPath(FSA_OWNER_PHOTOS);
	}

	public String getEmployeePhotosPath() {
		return getPath(EMPLOYEE_PHOTOS);
	}

	public String getResumesPath() {
		return getPath(RESUMES);
	}

	public String getJoiningLettersPath() {
		return getPath(JOINING_LETTERS);
	}

	public String getPmDrawingsPath() {
		return getPath(PM_DRAWINGS);
	}

	public String getPmDocumentsPath() {
		return getPath(PM_DOCUMENTS);
	}

	public String getPmSurveysPath() {
		return getPath(PM_SURVEYS);
	}

	public String getPmRfisPath() {
		return getPath(PM_RFIS);
	}

	public String getPmDprsPath() {
		return getPath(PM_DPRS);
	}

	public String getPmSnagsPath() {
		return getPath(PM_SNAGS);
	}

	public String getWarrantyEvidencePath() {
		return getPath(WARRANTY_EVIDENCE);
	}

	public String getTmsClaimsPath() {
		return getPath(TMS_CLAIMS);
	}

	public String getTmsPodsPath() {
		return getPath(TMS_PODS);
	}

	public String getTmsDocumentsPath() {
		return getPath(TMS_DOCUMENTS);
	}

	public String getClmDocumentsPath() {
		return getPath(CLM_DOCUMENTS);
	}

	public String getClmContractsPath() {
		return getPath(CLM_CONTRACTS);
	}

	public String getClmEvidencePath() {
		return getPath(CLM_EVIDENCE);
	}

	public String getCustomerPhotosPath() {
		return getPath(CUSTOMER_PHOTOS);
	}

	public String getServiceCustomerProductsPath() {
		return getPath(SERVICE_CUSTOMER_PRODUCTS);
	}

	public String getApkReleasesPath() {
		return getPath(APK_RELEASES);
	}

	public String getAppBrandingPath() {
		return getPath(APP_BRANDING);
	}

	public String getServiceEngineerDocsPath() {
		return getPath(SERVICE_ENGINEER_DOCS);
	}

	public String getDeliveryBoyDocsPath() {
		return getPath(DELIVERY_BOY_DOCS);
	}

	public String getVanDocumentsPath() {
		return getPath(VAN_DOCUMENTS);
	}

	public String getFranchiseDocumentsPath() {
		return getPath(FRANCHISE_DOCUMENTS);
	}

	public static final String URL_PREFIX = "/uploads";

	@PostConstruct
	public void init() {

		getProfilePicturesPath();
		getDocumentsPath();
		getProductsPath();
		getDealAttachmentsPath();
		getBulkPath();
		getDeliveryProofPath();
		getDealerDocumentsPath();
		getFsaVisitPhotosPath();
		getFsaSignaturesPath();
		getFsaOutletPhotosPath();
		getFsaOwnerPhotosPath();
		getEmployeePhotosPath();
		getResumesPath();
		getJoiningLettersPath();
		getPmDrawingsPath();
		getPmDocumentsPath();
		getPmSurveysPath();
		getPmRfisPath();
		getPmDprsPath();
		getPmSnagsPath();
		getWarrantyEvidencePath();
		getTemplatesPath();
		getTmsClaimsPath();
		getTmsPodsPath();
		getTmsDocumentsPath();
		getClmDocumentsPath();
		getClmContractsPath();
		getClmEvidencePath();
		getCustomerPhotosPath();
		getServiceCustomerProductsPath();
		getApkReleasesPath();
		getAppBrandingPath();
		getServiceEngineerDocsPath();
		getDeliveryBoyDocsPath();
		getVanDocumentsPath();
		getFranchiseDocumentsPath();

	}
}