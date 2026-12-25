package com.codewithhimanshu.deals.repository;

import com.codewithhimanshu.deals.entity.DealNote;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface DealNoteRepository extends JpaRepository<DealNote, Long> {
    List<DealNote> findByDealIdOrderByCreatedAtDesc(Integer dealId);
}
