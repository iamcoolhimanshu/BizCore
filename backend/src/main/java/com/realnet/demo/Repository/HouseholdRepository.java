package com.realnet.demo.Repository;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import com.realnet.demo.Entity.Household;

@Repository
public interface HouseholdRepository extends JpaRepository<Household, Integer> {
    List<Household> findByAccountId(Long accountId);
}
