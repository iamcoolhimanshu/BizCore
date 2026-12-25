package com.codewithhimanshu.timezone.repository;

import com.codewithhimanshu.timezone.entity.TimezonePreference;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface TimezonePreferenceRepository extends JpaRepository<TimezonePreference, Long> {

	Optional<TimezonePreference> findByUserId(Long userId);
}
