package com.codewithhimanshu.session.response;

import com.codewithhimanshu.fnd.response.OperationResponse;
import com.codewithhimanshu.session.entity.SessionItem;

import io.swagger.annotations.ApiModelProperty;
import lombok.Data;
import lombok.EqualsAndHashCode;

@Data
@EqualsAndHashCode(callSuper=false)
public class SessionResponse extends OperationResponse {
  @ApiModelProperty(required = true, value = "")
  private SessionItem item;
}
