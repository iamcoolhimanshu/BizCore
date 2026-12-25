package com.codewithhimanshu.fnd.response1;

import java.io.Serializable;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class UserSummaryDto implements Serializable {
    private static final long serialVersionUID = 1L;

    private Long userId;
    private String username;
    private String fullName;
    private String email;
    private String roleName;
    private Long usrGrpId;
    private String status;
    private Long accountId;
}
