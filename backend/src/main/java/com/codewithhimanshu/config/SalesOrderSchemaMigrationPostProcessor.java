package com.codewithhimanshu.config;

import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.BeansException;
import org.springframework.beans.factory.config.BeanPostProcessor;
import org.springframework.stereotype.Component;

import javax.sql.DataSource;
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.Statement;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

/**
 * Ensures large text columns on rn_inventory_sales_order are converted from VARCHAR
 * to TEXT (with DYNAMIC row format) before Hibernate ddl-auto=update runs,
 * preventing MySQL InnoDB "Row size too large (> 8126)" errors.
 */
@Slf4j
@Component
public class SalesOrderSchemaMigrationPostProcessor implements BeanPostProcessor {

	private static final String TABLE_NAME = "rn_inventory_sales_order";

	private static final Set<String> TEXT_COLUMNS = new HashSet<>(Arrays.asList(
			"customer_name",
			"contact_person",
			"contact_email",
			"sales_representative_name",
			"sales_representative_email",
			"warehouse_name",
			"price_list_name",
			"promotion_code",
			"staging_lane",
			"dock_door",
			"seal_number",
			"loaded_by",
			"billing_address",
			"shipping_address",
			"shipping_method",
			"carrier",
			"delivery_instructions",
			"special_instructions",
			"payment_terms",
			"customer_po_number",
			"customer_po",
			"customer_advance_payment",
			"credit_hold_reason",
			"credit_hold_placed_by",
			"credit_released_by",
			"credit_release_reason",
			"rejection_reason",
			"approved_by",
			"move_order_number",
			"packing_list_number",
			"shipment_number",
			"tracking_number",
			"eway_bill_number",
			"invoice_number",
			"return_authorization_number",
			"back_order_reason",
			"vendor_name",
			"vendor_contact",
			"vendor_reference",
			"vendor_shipping_method",
			"vendor_remarks",
			"po_number",
			"dropship_grn_number",
			"sample_reason",
			"sample_purpose",
			"original_so_number",
			"original_invoice_number",
			"original_shipment_number",
			"replacement_reason",
			"source_org_name",
			"source_warehouse_name",
			"dest_org_name",
			"dest_warehouse_name",
			"requested_by",
			"transfer_reason",
			"remarks",
			"cancelled_by",
			"cancellation_reason",
			"cancellation_remarks",
			"parent_so_number",
			"split_from_so_number",
			"created_by"
	));

	private volatile boolean migrated = false;

	@Override
	public Object postProcessAfterInitialization(Object bean, String beanName) throws BeansException {
		if (bean instanceof DataSource && !migrated) {
			migrated = true;
			migrateSalesOrderColumns((DataSource) bean);
		}
		return bean;
	}

	private void migrateSalesOrderColumns(DataSource dataSource) {
		try (Connection conn = dataSource.getConnection()) {
			String dbProduct = conn.getMetaData().getDatabaseProductName();
			if (dbProduct == null || !dbProduct.toLowerCase().contains("mysql")) {
				return;
			}
			String sql = "SELECT COLUMN_NAME, DATA_TYPE FROM information_schema.COLUMNS "
					+ "WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ?";
			List<String> columnsToConvert = new ArrayList<>();

			try (PreparedStatement ps = conn.prepareStatement(sql)) {
				ps.setString(1, TABLE_NAME);
				try (ResultSet rs = ps.executeQuery()) {
					while (rs.next()) {
						String colName = rs.getString("COLUMN_NAME");
						String dataType = rs.getString("DATA_TYPE");
						if (colName != null && dataType != null
								&& TEXT_COLUMNS.contains(colName.toLowerCase())
								&& "varchar".equalsIgnoreCase(dataType)) {
							columnsToConvert.add(colName);
						}
					}
				}
			}

			if (columnsToConvert.isEmpty()) {
				return;
			}

			StringBuilder alterClauses = new StringBuilder();
			for (int i = 0; i < columnsToConvert.size(); i++) {
				if (i > 0) {
					alterClauses.append(", ");
				}
				alterClauses.append("MODIFY COLUMN ").append(columnsToConvert.get(i)).append(" TEXT");
			}

			try (Statement stmt = conn.createStatement()) {
				String fullAlter = "ALTER TABLE " + TABLE_NAME + " ROW_FORMAT=DYNAMIC, " + alterClauses;
				log.info("Converting {} VARCHAR columns to TEXT on {} to stay within InnoDB row size limit.",
						columnsToConvert.size(), TABLE_NAME);
				try {
					stmt.executeUpdate(fullAlter);
				} catch (Exception ex) {
					log.warn("ALTER TABLE with ROW_FORMAT=DYNAMIC failed ({}), retrying without ROW_FORMAT.",
							ex.getMessage());
					stmt.executeUpdate("ALTER TABLE " + TABLE_NAME + " " + alterClauses);
				}
				log.info("Successfully converted {} columns on {} to TEXT.", columnsToConvert.size(), TABLE_NAME);
			}
		} catch (Exception e) {
			log.warn("Pre-Hibernate schema check for {} skipped or failed: {}", TABLE_NAME, e.getMessage());
		}
	}
}
