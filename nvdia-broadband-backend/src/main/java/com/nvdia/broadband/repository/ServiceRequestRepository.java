package com.nvdia.broadband.repository;

import com.nvdia.broadband.entity.ServiceRequest;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ServiceRequestRepository extends JpaRepository<ServiceRequest, Long> {
    List<ServiceRequest> findByUserMobile(String userMobile);
}
