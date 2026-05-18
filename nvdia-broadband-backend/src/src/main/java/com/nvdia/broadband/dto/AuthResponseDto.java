package com.nvdia.broadband.dto;

public class AuthResponseDto {
    private String message;
    private String role;
    private Object user;

    public AuthResponseDto(String message, String role) {
        this.message = message;
        this.role = role;
    }

    public AuthResponseDto(String message, String role, Object user) {
        this.message = message;
        this.role = role;
        this.user = user;
    }

    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }

    public String getRole() { return role; }
    public void setRole(String role) { this.role = role; }

    public Object getUser() { return user; }
    public void setUser(Object user) { this.user = user; }
}
