package com.nvdia.broadband.repository;

import com.nvdia.broadband.entity.Bill;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface BillRepository extends JpaRepository<Bill, Long> {
    List<Bill> findByCustomerMobile(String customerMobile);
}
