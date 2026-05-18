package com.nvdia.broadband.service;

import com.nvdia.broadband.dto.AuthResponseDto;
import com.nvdia.broadband.dto.LoginRequestDto;
import com.nvdia.broadband.dto.MessageResponseDto;
import com.nvdia.broadband.entity.AdminSignIn;
import com.nvdia.broadband.entity.SignIn;
import com.nvdia.broadband.repository.AdminSignInRepository;
import com.nvdia.broadband.repository.SignInRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class AuthServiceImpl implements AuthService {

    @Autowired
    private AdminSignInRepository adminRepo;

    @Autowired
    private SignInRepository userRepo;

    @Override
    public AuthResponseDto adminLogin(LoginRequestDto loginRequest) {
        AdminSignIn admin = adminRepo.findByUsernameAndPassword(loginRequest.getUsername(), loginRequest.getPassword());
        if (admin != null) {
            return new AuthResponseDto("Login successful", "ADMIN");
        }
        throw new RuntimeException("Invalid credentials");
    }

    @Override
    public MessageResponseDto userRegister(SignIn user) {
        SignIn existingUser = userRepo.findByMobilenumber(user.getMobilenumber());
        if (existingUser != null) {
            throw new RuntimeException("Mobile number already used");
        }
        userRepo.save(user);
        return new MessageResponseDto("User registered successfully");
    }

    @Override
    public AuthResponseDto userLogin(LoginRequestDto loginRequest) {
        Long mobile;
        try {
            mobile = Long.parseLong(loginRequest.getMobilenumber());
        } catch (NumberFormatException e) {
            throw new RuntimeException("Invalid mobile number format");
        }
        
        SignIn user = userRepo.findByUsernameAndMobilenumber(loginRequest.getUsername(), mobile);
        if (user != null) {
            return new AuthResponseDto("Login successful", "USER", user);
        }
        throw new RuntimeException("Invalid credentials");
    }

    @Override
    public List<SignIn> getAllUsers() {
        return userRepo.findAll();
    }

    @Override
    public MessageResponseDto updateUserStatus(Long id, String status) {
        SignIn user = userRepo.findById(id).orElseThrow(() -> new RuntimeException("User not found"));
        user.setStatus(status);
        userRepo.save(user);
        return new MessageResponseDto("User status updated successfully");
    }

    @Override
    public MessageResponseDto updateUserProfile(Long id, SignIn userDetails) {
        SignIn user = userRepo.findById(id).orElseThrow(() -> new RuntimeException("User not found"));
        if(userDetails.getCity() != null) user.setCity(userDetails.getCity());
        if(userDetails.getAddress() != null) user.setAddress(userDetails.getAddress());
        if(userDetails.getEmail() != null) user.setEmail(userDetails.getEmail());
        if(userDetails.getMobilenumber() != null) user.setMobilenumber(userDetails.getMobilenumber());
        userRepo.save(user);
        return new MessageResponseDto("User profile updated successfully");
    }
}
