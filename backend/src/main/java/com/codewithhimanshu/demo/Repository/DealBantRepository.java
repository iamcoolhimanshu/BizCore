package com.codewithhimanshu.demo.Repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;
import com.codewithhimanshu.demo.Entity.DealBant;

@Repository
public interface DealBantRepository extends JpaRepository<DealBant, Integer> {
	List<DealBant> findByDealId(Integer dealId);

	Optional<DealBant> findByDealIdAndBantKey(Integer dealId, String bantKey);
}