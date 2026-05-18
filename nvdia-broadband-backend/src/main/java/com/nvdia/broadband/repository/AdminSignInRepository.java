package com.nvdia.broadband.repository;

import com.nvdia.broadband.entity.AdminSignIn;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AdminSignInRepository extends JpaRepository<AdminSignIn, Long> {
    AdminSignIn findByUsernameAndPassword(String username, String password);
}
