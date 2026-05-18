package com.nvdia.broadband.controller;

import com.nvdia.broadband.dto.LoginRequestDto;
import com.nvdia.broadband.entity.SignIn;
import com.nvdia.broadband.service.AuthService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    @Autowired
    private AuthService authService;

    @PostMapping("/admin/login")
    public ResponseEntity<?> adminLogin(@RequestBody LoginRequestDto loginRequest) {
        return ResponseEntity.ok(authService.adminLogin(loginRequest));
    }

    @PostMapping("/user/register")
    public ResponseEntity<?> userRegister(@RequestBody SignIn user) {
        try {
            return ResponseEntity.ok(authService.userRegister(user));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    @PostMapping("/user/login")
    public ResponseEntity<?> userLogin(@RequestBody LoginRequestDto loginRequest) {
        return ResponseEntity.ok(authService.userLogin(loginRequest));
    }

    @GetMapping("/users")
    public ResponseEntity<?> getAllUsers() {
        return ResponseEntity.ok(authService.getAllUsers());
    }

    @PutMapping("/users/{id}/status")
    public ResponseEntity<?> updateUserStatus(@PathVariable Long id, @RequestBody Map<String, String> payload) {
        return ResponseEntity.ok(authService.updateUserStatus(id, payload.get("status")));
    }

    @PutMapping("/users/{id}")
    public ResponseEntity<?> updateUserProfile(@PathVariable Long id, @RequestBody SignIn userDetails) {
        return ResponseEntity.ok(authService.updateUserProfile(id, userDetails));
    }
}
