package com.codewithhimanshu.demo.Repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;

import com.codewithhimanshu.demo.Entity.Deals;

@Repository
public interface DealsRepository extends JpaRepository<Deals, Integer> {

    
    List<Deals> findByStage(String stage);

    @Query("SELECT d FROM Deals d WHERE d.deal_owner = :dealOwner")
    List<Deals> findByDeal_owner(@Param("dealOwner") String dealOwner);
    
    @Query("SELECT d FROM Deals d WHERE d.won = :isWon")
    List<Deals> findByIs_won(@Param("isWon") boolean isWon);

    @Query("SELECT d FROM Deals d WHERE d.lost = :isLost")
    List<Deals> findByIs_lost(@Param("isLost") boolean isLost);

	List<Deals> findByAccountId(Long accountId);
}