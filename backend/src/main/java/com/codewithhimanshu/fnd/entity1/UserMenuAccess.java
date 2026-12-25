package com.codewithhimanshu.fnd.entity1;

import java.io.Serializable;
import java.util.Date;

import javax.persistence.Column;
import javax.persistence.Entity;
import javax.persistence.GeneratedValue;
import javax.persistence.GenerationType;
import javax.persistence.Id;
import javax.persistence.Index;
import javax.persistence.Table;
import javax.persistence.Temporal;
import javax.persistence.TemporalType;
import javax.persistence.UniqueConstraint;

import com.fasterxml.jackson.annotation.JsonProperty;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import lombok.ToString;

@Entity
@Table(
    name = "SEC_USER_MENU_ACCESS",
    uniqueConstraints = {
        @UniqueConstraint(name = "uk_user_menu", columnNames = {"user_id", "menu_id"})
    },
    indexes = {
        @Index(name = "idx_uma_user", columnList = "user_id"),
        @Index(name = "idx_uma_menu", columnList = "menu_id")
    }
)
@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
@ToString
public class UserMenuAccess implements Serializable {

    private static final long serialVersionUID = 1L;

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "user_id", nullable = false)
    private Long userId;

    @Column(name = "menu_id", nullable = false)
    private Long menuId;

    /**
     * Permission state: "ALLOW", "DENY", "INHERIT"
     */
    @Column(name = "access_type", length = 20, nullable = false)
    private String accessType;

    @JsonProperty("mVisible")
    @Column(name = "m_visible", length = 10)
    private String mVisible;

    @JsonProperty("mCreate")
    @Column(name = "m_create", length = 10)
    private String mCreate;

    @JsonProperty("mEdit")
    @Column(name = "m_edit", length = 10)
    private String mEdit;

    @JsonProperty("mDelete")
    @Column(name = "m_delete", length = 10)
    private String mDelete;

    @JsonProperty("mQuery")
    @Column(name = "m_query", length = 10)
    private String mQuery;

    @Column(name = "m_export", length = 10)
    private String mexport;

    @JsonProperty("mAi")
    @Column(name = "m_ai", length = 10)
    private String mAi;

    @Column(name = "created_by", length = 100)
    private String createdBy;

    @Temporal(TemporalType.TIMESTAMP)
    @Column(name = "created_at")
    private Date createdAt;

    @Column(name = "updated_by", length = 100)
    private String updatedBy;

    @Temporal(TemporalType.TIMESTAMP)
    @Column(name = "updated_at")
    private Date updatedAt;
}
