package com.codewithhimanshu.pos.repository;

import com.codewithhimanshu.pos.entity.PosPrintTemplate;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface PosPrintTemplateRepository extends JpaRepository<PosPrintTemplate, Long> {

	List<PosPrintTemplate> findByTemplateType(String templateType);

	List<PosPrintTemplate> findByTemplateTypeAndIsActiveTrue(String templateType);

	Optional<PosPrintTemplate> findByTemplateTypeAndIsDefaultTrue(String templateType);

	List<PosPrintTemplate> findByStoreId(Long storeId);

	List<PosPrintTemplate> findByStoreIdAndTemplateType(Long storeId, String templateType);

	@Modifying
	@Query("UPDATE PosPrintTemplate t SET t.isDefault = false WHERE t.templateType = :templateType")
	void clearDefaultsByType(@Param("templateType") String templateType);

	@Modifying
	@Query("UPDATE PosPrintTemplate t SET t.isDefault = false WHERE t.templateType = :templateType AND t.storeId = :storeId")
	void clearDefaultsByTypeAndStore(@Param("templateType") String templateType, @Param("storeId") Long storeId);
}
