/**
 * BizCore Centralized Frontend Validation Utilities
 * Matching backend com.realnet.utils.ValidationUtils
 */

export const validatePhone = (phone, fieldName = "Phone Number") => {
  if (!phone || !String(phone).trim()) return null;
  const val = String(phone).trim();
  if (/[a-zA-Z]/.test(val)) {
    return `${fieldName} cannot contain alphabetic characters.`;
  }
  const digits = val.replace(/\D/g, "");
  if (digits.length < 7 || digits.length > 15) {
    return `${fieldName} must contain between 7 and 15 digits.`;
  }
  if (!/^[\+]?[(]?[0-9]{1,4}[)]?[-\s\.]?[0-9]{1,4}[-\s\.]?[0-9]{1,9}$/.test(val)) {
    return `${fieldName} is in an invalid format.`;
  }
  return null;
};

export const validateMobile = (mobile, fieldName = "Mobile Number") => {
  if (!mobile || !String(mobile).trim()) return null;
  const val = String(mobile).trim();
  if (/[a-zA-Z]/.test(val)) {
    return `${fieldName} cannot contain alphabetic characters.`;
  }
  const digits = val.replace(/\D/g, "");
  // Indian 10-digit mobile or international (10-13 digits)
  if (digits.length === 10) {
    if (!/^[6-9]\d{9}$/.test(digits)) {
      return `${fieldName} must be a valid 10-digit Indian mobile number starting with 6, 7, 8, or 9.`;
    }
  } else if (digits.length < 10 || digits.length > 15) {
    return `${fieldName} must be between 10 and 15 digits.`;
  }
  return null;
};

export const validateFax = (fax, fieldName = "Fax Number") => {
  if (!fax || !String(fax).trim()) return null;
  const val = String(fax).trim();
  if (/[a-zA-Z]/.test(val)) {
    return `${fieldName} cannot contain alphabetic characters.`;
  }
  const digits = val.replace(/\D/g, "");
  if (digits.length < 7 || digits.length > 15) {
    return `${fieldName} must contain between 7 and 15 digits.`;
  }
  return null;
};

export const validateUrl = (url, fieldName = "Website / URL") => {
  if (!url || !String(url).trim()) return null;
  const val = String(url).trim();
  const pattern = /^(https?:\/\/)?([a-zA-Z0-9]([a-zA-Z0-9\-]{0,61}[a-zA-Z0-9])?\.)+[a-zA-Z]{2,63}(\/.*)?$/;
  if (!pattern.test(val)) {
    return `${fieldName} must be a valid URL (e.g., https://example.com or example.com).`;
  }
  return null;
};

export const validateAccountNumber = (accNo, fieldName = "Account Number") => {
  if (!accNo || !String(accNo).trim()) return null;
  const val = String(accNo).trim();
  if (!/^\d{9,18}$/.test(val)) {
    return `${fieldName} must contain between 9 and 18 digits with no letters or special characters.`;
  }
  return null;
};

export const validateIfsc = (ifsc, fieldName = "IFSC Code") => {
  if (!ifsc || !String(ifsc).trim()) return null;
  const val = String(ifsc).trim().toUpperCase();
  if (val.length !== 11) {
    return `${fieldName} must contain exactly 11 characters in the format AAAA0XXXXXX.`;
  }
  if (!/^[A-Z]{4}0[A-Z0-9]{6}$/.test(val)) {
    return `${fieldName} is invalid. First 4 characters must be letters, 5th character must be 0, followed by 6 alphanumeric characters (e.g. SBIN0001234).`;
  }
  return null;
};

export const validateGstin = (gstin, fieldName = "GSTIN / GST Number") => {
  if (!gstin || !String(gstin).trim()) return null;
  const val = String(gstin).trim().toUpperCase();
  if (val.length !== 15) {
    return `${fieldName} must be exactly 15 characters (e.g., 22AAAAA0000A1Z5).`;
  }
  if (!/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/.test(val)) {
    return `${fieldName} is invalid. Format: 2-digit state code + 10-digit PAN + 1-digit entity + 'Z' + 1-digit checksum.`;
  }
  return null;
};

export const validatePan = (pan, fieldName = "PAN Number") => {
  if (!pan || !String(pan).trim()) return null;
  const val = String(pan).trim().toUpperCase();
  if (val.length !== 10) {
    return `${fieldName} must be exactly 10 characters (e.g., ABCDE1234F).`;
  }
  if (!/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(val)) {
    return `${fieldName} is invalid. Format must be 5 uppercase letters + 4 digits + 1 uppercase letter.`;
  }
  return null;
};

export const validateMsme = (msme, fieldName = "MSME / Udyam Number") => {
  if (!msme || !String(msme).trim()) return null;
  const val = String(msme).trim().toUpperCase();
  // UDYAM-XX-00-0000000 or general alphanumeric registration 7-25 chars
  if (!/^UDYAM-[A-Z]{2}-\d{2}-\d{7}$/.test(val) && !/^[A-Z0-9\-\/]{7,25}$/.test(val)) {
    return `${fieldName} must be a valid Udyam registration (e.g., UDYAM-MH-01-0012345) or registration format.`;
  }
  return null;
};

export const validateCin = (cin, fieldName = "CIN Number") => {
  if (!cin || !String(cin).trim()) return null;
  const val = String(cin).trim().toUpperCase();
  if (val.length !== 21) {
    return `${fieldName} must contain exactly 21 characters.`;
  }
  if (!/^[LUu][0-9]{5}[A-Za-z]{2}[0-9]{4}[A-Za-z]{3}[0-9]{6}$/.test(val)) {
    return `${fieldName} is invalid. Format: Listing status (L/U) + 5-digit industry + 2-letter state + 4-digit year + 3-letter ownership (PTC/PLC) + 6-digit number.`;
  }
  return null;
};

export const validatePurchaseDate = (dateStr, fieldName = "Purchase Date") => {
  if (!dateStr || !String(dateStr).trim()) return null;
  const val = String(dateStr).trim();
  const d = new Date(val);
  if (isNaN(d.getTime())) {
    return `${fieldName} is not a valid date.`;
  }
  const today = new Date().toISOString().slice(0, 10);
  if (val > today) {
    return `${fieldName} cannot be a future date.`;
  }
  return null;
};

export const validateSupplierRating = (rating) => {
  if (rating === undefined || rating === null || String(rating).trim() === "") return null;
  const r = Number(rating);
  if (isNaN(r) || !Number.isInteger(r) || r < 1 || r > 5) {
    return "Supplier Rating must be an integer between 1 and 5 stars.";
  }
  return null;
};

export const validateSupplierStatus = (status) => {
  if (!status || !String(status).trim()) return null;
  const val = String(status).trim().toUpperCase();
  if (!["ACTIVE", "BLOCKED", "INACTIVE", "SUSPENDED", "PENDING"].includes(val)) {
    return "Supplier Status must be ACTIVE, BLOCKED, or INACTIVE.";
  }
  return null;
};
