package com.codewithhimanshu.demo.Repository;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import com.codewithhimanshu.demo.Entity.Company;

@Repository
public interface CompanyRepository extends JpaRepository<Company, Integer> {

	List<Company> findByAccountId(Long accountId);
}