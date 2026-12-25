package com.codewithhimanshu.config;

import java.sql.Connection;
import java.sql.DatabaseMetaData;
import java.sql.ResultSet;
import java.sql.Statement;
import java.util.HashSet;
import java.util.Set;

import javax.annotation.PostConstruct;
import javax.sql.DataSource;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

import lombok.extern.slf4j.Slf4j;

/**
 * Ensures user-level email configuration columns exist in the SEC_USERS table
 * upon application startup.
 */
@Slf4j
@Component
public class UserDbMigrationInitializer {

	@Autowired
	private DataSource dataSource;

	@PostConstruct
	public void checkAndAddColumns() {
		try (Connection conn = dataSource.getConnection()) {
			DatabaseMetaData meta = conn.getMetaData();
			Set<String> existingColumns = new HashSet<>();

			// Check uppercase and lowercase table names
			try (ResultSet rs = meta.getColumns(conn.getCatalog(), null, "SEC_USERS", null)) {
				while (rs.next()) {
					existingColumns.add(rs.getString("COLUMN_NAME").toLowerCase());
				}
			}
			if (existingColumns.isEmpty()) {
				try (ResultSet rs = meta.getColumns(conn.getCatalog(), null, "sec_users", null)) {
					while (rs.next()) {
						existingColumns.add(rs.getString("COLUMN_NAME").toLowerCase());
					}
				}
			}

			log.info("Checking SEC_USERS columns. Found {} columns.", existingColumns.size());

			String[][] columnsToAdd = {
				{ "mail_provider", "VARCHAR(50)" },
				{ "mail_sender_name", "VARCHAR(100)" },
				{ "mail_sender_email", "VARCHAR(100)" },
				{ "mail_reply_to", "VARCHAR(100)" },
				{ "mail_smtp_host", "VARCHAR(100)" },
				{ "mail_smtp_port", "VARCHAR(10)" },
				{ "mail_smtp_username", "VARCHAR(100)" },
				{ "mail_smtp_password", "TEXT" },
				{ "mail_smtp_encryption", "VARCHAR(20)" },
				{ "mail_imap_host", "VARCHAR(100)" },
				{ "mail_imap_port", "VARCHAR(10)" },
				{ "mail_imap_username", "VARCHAR(100)" },
				{ "mail_imap_password", "TEXT" },
				{ "mail_imap_encryption", "VARCHAR(20)" }
			};

			try (Statement stmt = conn.createStatement()) {
				for (String[] col : columnsToAdd) {
					String colName = col[0];
					String colType = col[1];
					if (!existingColumns.contains(colName.toLowerCase())) {
						try {
							String sql = "ALTER TABLE SEC_USERS ADD COLUMN " + colName + " " + colType;
							log.info("Adding missing column to SEC_USERS: {}", sql);
							stmt.executeUpdate(sql);
							log.info("Successfully added column {} to SEC_USERS", colName);
						} catch (Exception ex) {
							log.warn("Could not add column {} via ALTER TABLE: {}", colName, ex.getMessage());
						}
					}
				}
			}
		} catch (Exception e) {
			log.error("Error during UserDbMigrationInitializer: {}", e.getMessage(), e);
		}
	}
}
