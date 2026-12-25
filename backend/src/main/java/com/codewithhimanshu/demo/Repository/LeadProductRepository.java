package com.codewithhimanshu.demo.Repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import com.codewithhimanshu.demo.Entity.LeadProduct;

@Repository
public interface LeadProductRepository extends JpaRepository<LeadProduct, Integer> {
	List<LeadProduct> findByLeadId(Integer leadId);
}