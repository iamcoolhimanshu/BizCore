package com.codewithhimanshu.demo.Entity;

import lombok.*;
import javax.persistence.*;
import java.time.LocalDateTime;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

@Entity
@Data
@JsonIgnoreProperties(ignoreUnknown = true)
public class Documents extends Extension {
	private static final long serialVersionUID = 1L;

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Integer id;

	private String time_created;
	private String author;
	private String folder;
	private String name;
	private String upload_date;
	private String file_name;
	private String file_original_name;
	private String file_size;
	private String file_type;

	@Column(columnDefinition = "TEXT")
	private String description;

	@Column(length = 500)
	private String tags;

	@Column(name = "is_shared")
	private Boolean is_shared;

	@Column(name = "public_token", unique = true)
	private String publicToken;

	@Column(name = "public_url")
	private String publicUrl;

	@Column(name = "public_url_view_mode", length = 50)
	private String publicUrlViewMode;

	@Column(name = "public_url_expires_at")
	private LocalDateTime publicUrlExpiresAt;

	@Column(name = "public_url_enabled")
	private Boolean publicUrlEnabled;
}