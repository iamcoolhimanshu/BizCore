package com.realnet.ApiGateway.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.realnet.ApiGateway.entity.ApiGateway_t;

import java.util.List;

@Repository
public interface ApiGateway_Repository extends JpaRepository<ApiGateway_t, Long> {

	List<ApiGateway_t> findByAccountId(Long accountId);

	List<ApiGateway_t> findByIsActiveTrue();

	boolean existsByGatewayNameAndAccountId(String gatewayName, Long accountId);
}
