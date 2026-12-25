package com.codewithhimanshu.demo.Repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import org.springframework.stereotype.Repository;

import com.codewithhimanshu.demo.Entity.Dealer;

@Repository
public interface DealerRepository extends JpaRepository<Dealer, Integer> {

	List<Dealer> findByAccountId(Long accountId);
}