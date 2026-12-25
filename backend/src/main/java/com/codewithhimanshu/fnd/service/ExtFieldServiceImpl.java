package com.codewithhimanshu.fnd.service;

import java.util.List;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import com.codewithhimanshu.exceptions.ResourceNotFoundException;
import com.codewithhimanshu.fnd.entity.Rn_Ext_Fields;
import com.codewithhimanshu.fnd.repository.ExtFieldRepository;
import com.codewithhimanshu.fnd.repository.Rn_LookUpRepository;
import com.codewithhimanshu.utils.WireFrameConstant;

@Service
public class ExtFieldServiceImpl implements ExtFieldService {

	@Value("${angularProjectPath}")
	private String angularProjectPath;

	@Value("${projectPath}")
	private String projectPath;

	@Autowired
	private ExtFieldRepository extFieldRepository;

	@Autowired
	Rn_LookUpRepository lookUpRepository1;

	@Override
	public List<Rn_Ext_Fields> getAll() {
		return extFieldRepository.findAll();
	}

//	@Override
//	public Page<Rn_Ext_Fields> getAll(Pageable page) {
//		return extFieldRepository.findAll(page);
//	}

	@Override
	public Rn_Ext_Fields getById(int id) {
		Rn_Ext_Fields rn_ext_fields = extFieldRepository.findById(id)
				.orElseThrow(() -> new ResourceNotFoundException("Extension Field not found :: " + id));
		return rn_ext_fields;
	}

	@Override
	public Rn_Ext_Fields save(Rn_Ext_Fields rn_ext_fields) {
		Rn_Ext_Fields savedRn_Ext_Fields = extFieldRepository.save(rn_ext_fields);
		return savedRn_Ext_Fields;
	}

	@Override
	public Rn_Ext_Fields updateById(int id, Rn_Ext_Fields extensionRequest) {
		Rn_Ext_Fields old_ext_field = extFieldRepository.findById(id)
				.orElseThrow(() -> new ResourceNotFoundException("Extension Field not found :: " + id));

		old_ext_field.setField_name(extensionRequest.getField_name());
		old_ext_field.setMapping(extensionRequest.getMapping());
		old_ext_field.setData_type(extensionRequest.getData_type());
		old_ext_field.setType(extensionRequest.getType());
		old_ext_field.setActive(extensionRequest.isActive());
		final Rn_Ext_Fields updated_ext_field = extFieldRepository.save(old_ext_field);
		return updated_ext_field;
	}

	@Override
	public boolean deleteById(int id) {
		if (!extFieldRepository.existsById(id)) {
			throw new ResourceNotFoundException("Extension Field not found :: " + id);
		}
		Rn_Ext_Fields rn_ext_fields = extFieldRepository.findById(id)
				.orElseThrow(() -> new ResourceNotFoundException("Extension Field not found :: " + id));
		extFieldRepository.delete(rn_ext_fields);
		return true;
	}

	@Override
	public String buildExtensionByFormCode(String acc_id, String f_code, Integer formId) {

		Optional<Rn_Ext_Fields> extensions = extFieldRepository.findById(formId);
		StringBuilder extension_entry_form = new StringBuilder();

		if (extensions == null || !extensions.isPresent()) {
			throw new ResourceNotFoundException("Extension Fields Not Found");
		} else {
			Rn_Ext_Fields extension = extensions.get();
			String data_type = extension.getData_type();
			String mapping = extension.getMapping();
			String field_name = extension.getField_name();

			String ext = ",\"extValue\":\"" + mapping + "\"";

			if (WireFrameConstant.DT_TEXTFIELD.equals(data_type)) {
				extension_entry_form.append("{\"fieldName\":\"" + field_name
						+ "\",\"fieldType\":\"text\",\"fieldValue\":\"\",\"formCode\":\"" + f_code + "\"" + ext + "},");
			}

			if (WireFrameConstant.DT_DATE.equals(data_type)) {
				extension_entry_form.append("{\"fieldName\":\"" + field_name
						+ "\",\"fieldType\":\"date\",\"fieldValue\":\"\",\"formCode\":\"" + f_code + "\"" + ext + "},");
			}

			if (WireFrameConstant.DT_LONGTEXT.equals(data_type)) {
				extension_entry_form.append("{\"fieldName\":\"" + field_name
						+ "\",\"fieldType\":\"textarea\",\"fieldValue\":\"\",\"formCode\":\"" + f_code + "\"" + ext
						+ "},");
			}

			if (WireFrameConstant.FIELD_CHECKBOX.equals(data_type)) {
				extension_entry_form.append("{\"fieldName\":\"" + field_name
						+ "\",\"fieldType\":\"checkbox\",\"fieldValue\":\"\",\"formCode\":\"" + f_code + "\"" + ext
						+ "},");
			}

			if (WireFrameConstant.FIELD_AUTOCOMPLETE.equals(data_type)) {
				extension_entry_form.append("{\"fieldName\":\"" + field_name
						+ "\",\"fieldType\":\"text\",\"fieldValue\":\"\",\"formCode\":\"" + f_code + "\"" + ext + "},");
			}
		}
		extension_entry_form.deleteCharAt(extension_entry_form.length() - 1);

		return extension_entry_form.toString();
	}

	@Override
	public String stringReplace(String str, String start, String end, String replaceWith) {
		int i = str.indexOf(start);
		while (i != -1) {
			int j = str.indexOf(end, i + 1);
			if (j != -1) {
				String data = str.substring(0, i + start.length()) + "\n" + replaceWith + "\n";
				String temp = str.substring(j);
				data += temp;
				str = data;
				i = str.indexOf(start, i + replaceWith.length() + end.length() + 1);
			} else {
				break;
			}
		}
		return str;
	}
}
