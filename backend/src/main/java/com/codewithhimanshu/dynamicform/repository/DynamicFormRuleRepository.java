package com.codewithhimanshu.dynamicform.repository;

import com.codewithhimanshu.dynamicform.entity.DynamicFormRule;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface DynamicFormRuleRepository extends JpaRepository<DynamicFormRule, Long> {

    List<DynamicFormRule> findByExtensionIdAndActiveTrueOrderByRuleOrderAsc(Long extensionId);

    List<DynamicFormRule> findByExtensionIdOrderByRuleOrderAsc(Long extensionId);

    void deleteByExtensionId(Long extensionId);
}
