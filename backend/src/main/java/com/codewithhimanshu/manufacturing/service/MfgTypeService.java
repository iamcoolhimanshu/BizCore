package com.codewithhimanshu.manufacturing.service;

import com.codewithhimanshu.manufacturing.entity.MfgType;
import java.util.List;

public interface MfgTypeService {

	List<MfgType> getAllMfgTypes(String search);

	List<MfgType> getActiveMfgTypes();

	MfgType getMfgTypeById(Long id);

	MfgType createMfgType(MfgType mfgType);

	MfgType updateMfgType(Long id, MfgType mfgType);

	MfgType toggleStatus(Long id);

	void deleteMfgType(Long id);

	void initDefaultMfgTypes();
}
