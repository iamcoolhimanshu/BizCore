package com.codewithhimanshu.demo.Entity;

import lombok.*;
import javax.persistence.*;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

@Entity
@Table(name = "brand_category_mapping")
@Data
@JsonIgnoreProperties(ignoreUnknown = true)
public class BrandCategoryMapping extends Extension {
    private static final long serialVersionUID = 1L;

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @Column(name = "brand_id")
    private Integer brandId;

    @Column(name = "category_id")
    private Integer categoryId;

    @Column(name = "sub_category_id")
    private Integer subCategoryId;

    /** Category | SubCategory */
    @Column(name = "mapping_type")
    private String mappingType;

    private String status;
}
