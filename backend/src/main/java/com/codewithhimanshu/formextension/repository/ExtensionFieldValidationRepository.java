package com.codewithhimanshu.formextension.repository;

import com.codewithhimanshu.formextension.entity.ExtensionFieldValidation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface ExtensionFieldValidationRepository extends JpaRepository<ExtensionFieldValidation, Long> {

    List<ExtensionFieldValidation> findByFieldMasterIdAndActive(Long fieldMasterId, boolean active);

    List<ExtensionFieldValidation> findByFieldMasterIdIn(List<Long> fieldMasterIds);
}
