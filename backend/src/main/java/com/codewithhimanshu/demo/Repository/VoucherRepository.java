package com.codewithhimanshu.demo.Repository;

import com.codewithhimanshu.demo.Entity.Voucher;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface VoucherRepository extends JpaRepository<Voucher, Integer> {

	List<Voucher> findByAccountId(Long accountId);

	List<Voucher> findByAccountIdAndStatus(Long accountId, String status);

	@Query("SELECT v FROM Voucher v WHERE v.voucher_code = :voucherCode AND v.accountId = :accountId")
	Optional<Voucher> findByVoucher_codeAndAccountId(@Param("voucherCode") String voucherCode,
			@Param("accountId") Long accountId);
}