package com.codewithhimanshu.leadscraping.service;

import java.util.ArrayList;
import java.util.List;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

public class BusinessCardParser {

	private static final Pattern EMAIL = Pattern.compile("[\\w.+-]+@[\\w-]+\\.[a-zA-Z]{2,}");
	private static final Pattern PHONE = Pattern
			.compile("(\\+?\\d{1,3}[\\s.-]?)?(\\(?\\d{2,4}\\)?[\\s.-]?){2,4}\\d{3,4}");
	private static final Pattern WEBSITE = Pattern
			.compile("(?i)\\b((https?://)?(www\\.)?[a-z0-9-]+\\.[a-z]{2,}(/[\\w-]*)*)\\b");
	private static final Pattern JOB_TITLE_HINT = Pattern
			.compile("(?i)\\b(CEO|CTO|CFO|COO|founder|co-founder|director|manager|president|vice president|VP|head of|"
					+ "sales|marketing|engineer|consultant|executive|owner|partner|architect|designer|analyst)\\b");
	private static final Pattern COMPANY_HINT = Pattern
			.compile("(?i)\\b(inc\\.?|ltd\\.?|llc|pvt\\.?|private|limited|corp\\.?|company|co\\.|group|technologies|"
					+ "solutions|enterprises|industries)\\b");

	public static class CardFields {
		public String name;
		public String jobTitle;
		public String company;
		public String email;
		public String phone;
		public String website;
		public String address;
	}

	public CardFields parse(String ocrText) {
		CardFields f = new CardFields();
		if (ocrText == null || ocrText.isBlank()) {
			return f;
		}

		List<String> lines = new ArrayList<>();
		for (String line : ocrText.split("\\r?\\n")) {
			String trimmed = line.trim();
			if (!trimmed.isBlank()) {
				lines.add(trimmed);
			}
		}

		Matcher em = EMAIL.matcher(ocrText);
		if (em.find()) {
			f.email = em.group();
		}

		Matcher site = WEBSITE.matcher(ocrText);
		while (site.find()) {
			String candidate = site.group();
			if (f.email == null || !f.email.contains(candidate)) {
				f.website = normalizeWebsite(candidate);
				break;
			}
		}

		Matcher ph = PHONE.matcher(ocrText);
		if (ph.find()) {
			String candidate = ph.group().trim();
			if (candidate.replaceAll("[^0-9]", "").length() >= 7) {
				f.phone = candidate;
			}
		}

		List<String> remaining = new ArrayList<>();
		for (String line : lines) {
			boolean isEmailLine = f.email != null && line.contains(f.email);
			boolean isPhoneLine = f.phone != null && line.contains(f.phone);
			boolean isWebsiteLine = f.website != null && line.toLowerCase().contains(stripScheme(f.website));
			if (!isEmailLine && !isPhoneLine && !isWebsiteLine) {
				remaining.add(line);
			}
		}

		for (String line : remaining) {
			if (f.jobTitle == null && JOB_TITLE_HINT.matcher(line).find()) {
				f.jobTitle = line;
			} else if (f.company == null && COMPANY_HINT.matcher(line).find()) {
				f.company = line;
			}
		}

		for (String line : remaining) {
			if (line.equals(f.jobTitle) || line.equals(f.company)) {
				continue;
			}
			if (looksLikeAddress(line)) {
				f.address = f.address == null ? line : f.address + ", " + line;
				continue;
			}
			if (f.name == null && looksLikePersonName(line)) {
				f.name = line;
			}
		}

		// Fallback: first remaining, unclassified line becomes the name.
		if (f.name == null) {
			for (String line : remaining) {
				if (!line.equals(f.jobTitle) && !line.equals(f.company) && !line.equals(f.address)) {
					f.name = line;
					break;
				}
			}
		}
		// Fallback: if nothing looked like a company, use the second unclassified line.
		if (f.company == null) {
			for (String line : remaining) {
				if (!line.equals(f.name) && !line.equals(f.jobTitle) && !line.equals(f.address)) {
					f.company = line;
					break;
				}
			}
		}

		return f;
	}

	private boolean looksLikePersonName(String line) {
		if (line.length() > 60 || line.matches(".*\\d{3,}.*")) {
			return false;
		}
		String[] words = line.split("\\s+");
		return words.length >= 1 && words.length <= 4;
	}

	private boolean looksLikeAddress(String line) {
		return line.matches(".*\\b\\d{3,}\\b.*")
				&& (line.toLowerCase().contains("street") || line.toLowerCase().contains("road")
						|| line.toLowerCase().contains("avenue") || line.toLowerCase().contains("floor")
						|| line.toLowerCase().contains("sector") || line.matches(".*\\d{5,6}.*"));
	}

	private String normalizeWebsite(String raw) {
		String w = raw.trim();
		if (!w.matches("(?i)^https?://.*")) {
			w = "https://" + w;
		}
		return w;
	}

	private String stripScheme(String url) {
		return url.toLowerCase().replaceFirst("^https?://", "").replaceFirst("^www\\.", "");
	}
}