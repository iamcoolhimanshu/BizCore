package com.codewithhimanshu.demo.DTO;

import lombok.Data;
import java.util.List;
import java.util.Map;

@Data
public class AiParseResultDTO {
	private Integer jobId;
	private String status;
	private String detectedCategory;
	private double schemaConfidence;
	private List<String> detectedFields;
	private List<String> variantAxes;
	private int totalRows;
	private int productsCreated;
	private int variantsCreated;
	private int attributesDetected;
	private int categoriesAutoCreated;
	private int enrichedCount;
	private List<Map<String, Object>> errors;
	private String currentStage;
	private SchemaPreviewDTO schemaPreview;

	@Data
	public static class SchemaPreviewDTO {
		private String categoryKey;
		private String categoryLabel;
		private List<FieldDefinitionDTO> fields;
		private List<String> filterFields;
		private List<String> variantAxes;
	}

	@Data
	public static class FieldDefinitionDTO {
		private String fieldName;
		private String label;
		private String dataType;
		private boolean required;
		private boolean filterable;
		private boolean searchable;
		private List<String> options;
		private String unit;
		private String group;
		private int displayOrder;
	}
}