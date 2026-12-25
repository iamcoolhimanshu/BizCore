package com.codewithhimanshu.fnd.response1;

import java.io.Serializable;
import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class UserMenuOverrideDto implements Serializable {
    private static final long serialVersionUID = 1L;

    private Long menuId;
    private String accessType; // "ALLOW", "DENY", "INHERIT"

    @JsonProperty("mVisible")
    private String mVisible;

    @JsonProperty("mCreate")
    private String mCreate;

    @JsonProperty("mEdit")
    private String mEdit;

    @JsonProperty("mDelete")
    private String mDelete;

    @JsonProperty("mQuery")
    private String mQuery;

    private String mexport;

    @JsonProperty("mAi")
    private String mAi;
}
