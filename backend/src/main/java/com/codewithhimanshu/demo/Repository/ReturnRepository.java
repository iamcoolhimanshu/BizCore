package com.codewithhimanshu.demo.Repository;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import com.codewithhimanshu.demo.Entity.Return;

@Repository
public interface ReturnRepository extends JpaRepository<Return, Integer> {
    List<Return> findByAccountId(Long accountId);
}
