package com.realnet.demo.Repository;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import com.realnet.demo.Entity.Return;

@Repository
public interface ReturnRepository extends JpaRepository<Return, Integer> {
    List<Return> findByAccountId(Long accountId);
}
