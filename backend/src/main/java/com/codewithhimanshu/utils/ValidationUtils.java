package com.codewithhimanshu.utils;

import java.time.LocalDate;
import java.util.Arrays;
import java.util.HashSet;
import java.util.Set;
import java.util.regex.Pattern;

public class ValidationUtils {

    // Phone: 7-20 digits, allowing +, -, (, ), spaces
    private static final Pattern PHONE_PATTERN = Pattern.compile("^(\\+?[0-9]{1,4}[\\s\\-]?)?(\\(?[0-9]{2,5}\\)?[\\s\\-]?)?[0-9]{3,12}([\\s\\-]?[0-9]{3,6})?$");
    private static final Pattern PHONE_HAS_DIGITS = Pattern.compile(".*\\d{7,}.*");

    // Mobile: India 10 digits starting with 6-9 (optional +91/91/0 prefix), or international + followed by 8-15 digits
    private static final Pattern INDIA_MOBILE_PATTERN = Pattern.compile("^(?:(?:\\+91|91|0)[\\s\\-]?)?[6-9]\\d{9}$");
    private static final Pattern INTL_MOBILE_PATTERN = Pattern.compile("^\\+[1-9]\\d{7,14}$");

    // Fax: 7-20 chars phone/fax format
    private static final Pattern FAX_PATTERN = Pattern.compile("^(\\+?[0-9]{1,4}[\\s\\-]?)?(\\(?[0-9]{2,5}\\)?[\\s\\-]?)?[0-9]{3,12}([\\s\\-]?[0-9]{3,6})?$");

    // URL / Website: http://, https:// or domain-like
    private static final Pattern URL_PATTERN = Pattern.compile("^(https?:\\/\\/)?([a-zA-Z0-9]([a-zA-Z0-9\\-]{0,61}[a-zA-Z0-9])?\\.)+[a-zA-Z]{2,}(:\\d{1,5})?(\\/.*)?$");

    // Bank Account: 9 to 18 digits
    private static final Pattern ACCOUNT_NUM_PATTERN = Pattern.compile("^\\d{9,18}$");

    // Indian IFSC: 11 characters (AAAA0XXXXXX)
    private static final Pattern IFSC_PATTERN = Pattern.compile("^[A-Z]{4}0[A-Z0-9]{6}$");

    // Indian GSTIN: 15 characters
    private static final Pattern GSTIN_PATTERN = Pattern.compile("^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$");

    // Indian PAN: 10 characters (ABCDE1234F)
    private static final Pattern PAN_PATTERN = Pattern.compile("^[A-Z]{5}[0-9]{4}[A-Z]{1}$");

    // MSME / Udyam: UDYAM-XX-00-0000000 or legacy
    private static final Pattern MSME_PATTERN = Pattern.compile("^(UDYAM-[A-Z]{2}-[0-9]{2}-[0-9]{7}|[A-Z]{2}[0-9]{2}[A-Z][0-9]{7}|[0-9]{12})$");

    // CIN: 21 characters (L/U + 5 digits + 2 letters + 4 digits + 3 letters + 6 digits)
    private static final Pattern CIN_PATTERN = Pattern.compile("^[LU][0-9]{5}[A-Z]{2}[0-9]{4}[A-Z]{3}[0-9]{6}$");

    private static final Set<String> VALID_SUPPLIER_STATUSES = new HashSet<>(
            Arrays.asList("ACTIVE", "BLOCKED", "PENDING_APPROVAL", "INACTIVE", "SUSPENDED", "DRAFT")
    );

    public static String trim(String val) {
        return val == null ? null : val.trim();
    }

    public static String normalizeUpper(String val) {
        return val == null ? null : val.trim().toUpperCase();
    }

    public static boolean isValidPhone(String phone) {
        if (phone == null || phone.trim().isEmpty()) return true;
        String p = phone.trim();
        if (p.matches(".*[a-zA-Z].*")) return false;
        return PHONE_PATTERN.matcher(p).matches() && PHONE_HAS_DIGITS.matcher(p).matches();
    }

    public static boolean isValidMobile(String mobile) {
        if (mobile == null || mobile.trim().isEmpty()) return true;
        String m = mobile.trim();
        if (m.matches(".*[a-zA-Z].*")) return false;
        return INDIA_MOBILE_PATTERN.matcher(m).matches() || INTL_MOBILE_PATTERN.matcher(m).matches();
    }

    public static boolean isValidFax(String fax) {
        if (fax == null || fax.trim().isEmpty()) return true;
        String f = fax.trim();
        if (f.matches(".*[a-zA-Z].*")) return false;
        return FAX_PATTERN.matcher(f).matches() && PHONE_HAS_DIGITS.matcher(f).matches();
    }

    public static boolean isValidUrl(String url) {
        if (url == null || url.trim().isEmpty()) return true;
        String u = url.trim();
        return URL_PATTERN.matcher(u).matches();
    }

    public static boolean isValidAccountNumber(String acc) {
        if (acc == null || acc.trim().isEmpty()) return true;
        return ACCOUNT_NUM_PATTERN.matcher(acc.trim()).matches();
    }

    public static boolean isValidIfsc(String ifsc) {
        if (ifsc == null || ifsc.trim().isEmpty()) return true;
        return IFSC_PATTERN.matcher(ifsc.trim().toUpperCase()).matches();
    }

    public static boolean isValidGst(String gst) {
        if (gst == null || gst.trim().isEmpty()) return true;
        return GSTIN_PATTERN.matcher(gst.trim().toUpperCase()).matches();
    }

    public static boolean isValidPan(String pan) {
        if (pan == null || pan.trim().isEmpty()) return true;
        return PAN_PATTERN.matcher(pan.trim().toUpperCase()).matches();
    }

    public static boolean isValidMsme(String msme) {
        if (msme == null || msme.trim().isEmpty()) return true;
        return MSME_PATTERN.matcher(msme.trim().toUpperCase()).matches();
    }

    public static boolean isValidCin(String cin) {
        if (cin == null || cin.trim().isEmpty()) return true;
        return CIN_PATTERN.matcher(cin.trim().toUpperCase()).matches();
    }

    public static boolean isValidSupplierRating(Integer rating) {
        if (rating == null) return true;
        return rating >= 1 && rating <= 5;
    }

    public static boolean isValidSupplierStatus(String status) {
        if (status == null || status.trim().isEmpty()) return true;
        return VALID_SUPPLIER_STATUSES.contains(status.trim().toUpperCase());
    }

    public static boolean isValidPurchaseDate(LocalDate date) {
        if (date == null) return true;
        // Purchase date cannot be in the future (beyond tomorrow to account for slight timezone buffer)
        return !date.isAfter(LocalDate.now().plusDays(1));
    }
}
