package com.realnet.demo.Repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import com.realnet.demo.Entity.LeadProduct;

@Repository
public interface LeadProductRepository extends JpaRepository<LeadProduct, Integer> {
	List<LeadProduct> findByLeadId(Integer leadId);
}