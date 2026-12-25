package com.codewithhimanshu.dynamicform.repository;

import com.codewithhimanshu.dynamicform.entity.DynamicFormOption;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface DynamicFormOptionRepository extends JpaRepository<DynamicFormOption, Long> {

    List<DynamicFormOption> findByFieldIdAndActiveTrueOrderByOptionOrderAsc(Long fieldId);

    void deleteByFieldId(Long fieldId);
}
