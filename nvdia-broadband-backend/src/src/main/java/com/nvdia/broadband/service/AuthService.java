package com.nvdia.broadband.service;

import com.nvdia.broadband.dto.AuthResponseDto;
import com.nvdia.broadband.dto.LoginRequestDto;
import com.nvdia.broadband.dto.MessageResponseDto;
import com.nvdia.broadband.entity.SignIn;

import java.util.List;

public interface AuthService {
    AuthResponseDto adminLogin(LoginRequestDto loginRequest);
    MessageResponseDto userRegister(SignIn user);
    AuthResponseDto userLogin(LoginRequestDto loginRequest);
    List<SignIn> getAllUsers();
    MessageResponseDto updateUserStatus(Long id, String status);
    MessageResponseDto updateUserProfile(Long id, SignIn userDetails);
}
