package com.codewithhimanshu.demo.Entity;

import lombok.*;
import javax.persistence.*;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

@Entity
@Data
@JsonIgnoreProperties(ignoreUnknown = true)
@Table(name = "locator_structure_segment", uniqueConstraints = @UniqueConstraint(name = "uq_lss_hdr_seq", columnNames = {
		"structure_id", "segment_no" }))
public class LocatorStructureSegment extends Extension {

	private static final long serialVersionUID = 1L;

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Integer id;

	@Column(name = "structure_id", nullable = false)
	private Integer structureId;

	@Column(name = "segment_no", nullable = false)
	private Integer segmentNo;

	@Column(name = "segment_name", nullable = false, length = 50)
	private String segmentName;

	@Column(name = "segment_label", length = 100)
	private String segmentLabel;

	@Column(name = "value_type", length = 20)
	private String valueType = "ALPHANUMERIC";

	@Column(name = "max_length")
	private Integer maxLength = 10;

	@Column(name = "is_mandatory")
	private Boolean isMandatory = true;

	@Column(name = "entry_mode", length = 20)
	private String entryMode = "PREDEFINED";

	@Column(name = "lookup_type", length = 100)
	private String lookupType;

	@Column(name = "is_freefield")
	private Boolean isFreefield = false;

	@Column(name = "use_custom_string")
	private Boolean useCustomString = false;

	@Column(name = "custom_string_values", columnDefinition = "TEXT")
	private String customStringValues;
}