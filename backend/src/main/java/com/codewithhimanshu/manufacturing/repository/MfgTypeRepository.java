package com.codewithhimanshu.manufacturing.repository;

import com.codewithhimanshu.manufacturing.entity.MfgType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface MfgTypeRepository extends JpaRepository<MfgType, Long> {

	Optional<MfgType> findByMfgTypeCodeIgnoreCase(String mfgTypeCode);

	Optional<MfgType> findByMfgTypeNameIgnoreCase(String mfgTypeName);

	List<MfgType> findByIsActiveTrueOrderByMfgTypeNameAsc();

	List<MfgType> findAllByOrderByCreatedAtDesc();

	boolean existsByMfgTypeCodeIgnoreCase(String mfgTypeCode);

	boolean existsByMfgTypeCodeIgnoreCaseAndIdNot(String mfgTypeCode, Long id);

	boolean existsByMfgTypeNameIgnoreCase(String mfgTypeName);

	boolean existsByMfgTypeNameIgnoreCaseAndIdNot(String mfgTypeName, Long id);

	@Query("SELECT m FROM MfgType m WHERE " +
		   "LOWER(m.mfgTypeCode) LIKE LOWER(CONCAT('%', :query, '%')) OR " +
		   "LOWER(m.mfgTypeName) LIKE LOWER(CONCAT('%', :query, '%')) OR " +
		   "LOWER(COALESCE(m.description, '')) LIKE LOWER(CONCAT('%', :query, '%')) " +
		   "ORDER BY m.createdAt DESC")
	List<MfgType> searchMfgTypes(@Param("query") String query);
}
