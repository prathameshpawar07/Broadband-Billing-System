package com.nvdia.broadband.repository;

import com.nvdia.broadband.entity.SignIn;
import org.springframework.data.jpa.repository.JpaRepository;

public interface SignInRepository extends JpaRepository<SignIn, Long> {
    SignIn findByUsernameAndMobilenumber(String username, Long mobilenumber);
    SignIn findByMobilenumber(Long mobilenumber);
}
