package com.codewithhimanshu.geography.repository;

import com.codewithhimanshu.geography.entity.GeographyDefinition;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface GeographyDefinitionRepository extends JpaRepository<GeographyDefinition, Long> {

    /** Returns the definition for the given customer/org. */
    Optional<GeographyDefinition> findByOrgId(Long orgId);
}
