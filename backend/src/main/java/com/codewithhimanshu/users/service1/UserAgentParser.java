package com.codewithhimanshu.users.service1;

import javax.servlet.http.HttpServletRequest;

public final class UserAgentParser {

	private UserAgentParser() {}

	public static String extractClientIp(HttpServletRequest request) {
		if (request == null) return null;
		String[] headers = {
			"X-Forwarded-For",
			"X-Real-IP",
			"Proxy-Client-IP",
			"WL-Proxy-Client-IP"
		};
		for (String h : headers) {
			String val = request.getHeader(h);
			if (val != null && !val.isBlank() && !"unknown".equalsIgnoreCase(val)) {
				return val.split(",")[0].trim();
			}
		}
		return request.getRemoteAddr();
	}

	public static String extractUserAgent(HttpServletRequest request) {
		if (request == null) return null;
		String ua = request.getHeader("User-Agent");
		return (ua != null && !ua.isBlank()) ? ua : null;
	}

	public static String parseDeviceType(String ua) {
		if (ua == null || ua.isBlank()) return "Unknown";
		String lower = ua.toLowerCase();
		if (lower.contains("ipad") || lower.contains("tablet")) return "Tablet";
		if (lower.contains("mobile") || lower.contains("android") || lower.contains("iphone")) return "Mobile";
		if (lower.contains("postman") || lower.contains("curl") || lower.contains("okhttp") || lower.contains("python")) return "API Client";
		return "Desktop";
	}

	public static String parseOs(String ua) {
		if (ua == null || ua.isBlank()) return "Unknown";
		String lower = ua.toLowerCase();
		if (lower.contains("windows nt 10") || lower.contains("windows nt 11")) return "Windows 10/11";
		if (lower.contains("windows")) return "Windows";
		if (lower.contains("mac os x") || lower.contains("macintosh")) return "macOS";
		if (lower.contains("android")) return "Android";
		if (lower.contains("iphone") || lower.contains("ipad") || lower.contains("ios")) return "iOS";
		if (lower.contains("linux")) return "Linux";
		return "Unknown";
	}

	public static String parseBrowser(String ua) {
		if (ua == null || ua.isBlank()) return "Unknown";
		String lower = ua.toLowerCase();
		if (lower.contains("edg/")) return "Microsoft Edge";
		if (lower.contains("opr/") || lower.contains("opera")) return "Opera";
		if (lower.contains("chrome/") && !lower.contains("edg/")) return "Google Chrome";
		if (lower.contains("safari/") && !lower.contains("chrome/")) return "Safari";
		if (lower.contains("firefox/")) return "Mozilla Firefox";
		if (lower.contains("postman")) return "Postman";
		if (lower.contains("curl")) return "cURL";
		return "Unknown";
	}

	public static String formatDeviceSummary(HttpServletRequest request) {
		String ua = extractUserAgent(request);
		if (ua == null) return null;
		return parseDeviceType(ua) + " · " + parseOs(ua) + " · " + parseBrowser(ua);
	}
}
