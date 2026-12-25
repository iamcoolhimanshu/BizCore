package com.codewithhimanshu.users.response;

import com.codewithhimanshu.fnd.response.OperationResponse;

import io.swagger.annotations.ApiModelProperty;
import lombok.Data;
import lombok.EqualsAndHashCode;

@Data
@EqualsAndHashCode(callSuper = false)
public class UserResponse extends OperationResponse {
	@ApiModelProperty(required = true, value = "")
	private UserItem item;

}
