package com.nvdia.broadband.repository;

import com.nvdia.broadband.entity.DataUsage;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface DataUsageRepository extends JpaRepository<DataUsage, Long> {
    List<DataUsage> findByUserMobile(String userMobile);
}
