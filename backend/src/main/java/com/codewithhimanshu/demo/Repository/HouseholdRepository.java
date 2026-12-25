package com.codewithhimanshu.demo.Repository;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import com.codewithhimanshu.demo.Entity.Household;

@Repository
public interface HouseholdRepository extends JpaRepository<Household, Integer> {
    List<Household> findByAccountId(Long accountId);
}
