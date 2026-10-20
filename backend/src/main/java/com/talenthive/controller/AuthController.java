package com.talenthive.controller;

import com.talenthive.dto.request.LoginRequest;
import com.talenthive.dto.request.RegisterRequest;
import com.talenthive.dto.response.ApiResponse;
import com.talenthive.dto.response.AuthResponse;
import com.talenthive.dto.response.UserSummaryResponse;
import com.talenthive.service.AuthService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/register")
    public ResponseEntity<ApiResponse<AuthResponse>> register(@Valid @RequestBody RegisterRequest request) {
        AuthResponse response = authService.register(request);
        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(ApiResponse.success("Account registered successfully", response));
    }

    @PostMapping("/login")
    public ResponseEntity<ApiResponse<AuthResponse>> login(@Valid @RequestBody LoginRequest request) {
        AuthResponse response = authService.login(request);
        return ResponseEntity
                .ok(ApiResponse.success("Login successful", response));
    }

    @GetMapping("/me")
    public ResponseEntity<ApiResponse<UserSummaryResponse>> getCurrentUser(Authentication authentication) {
        UserSummaryResponse response = authService.getCurrentUser(authentication.getName());
        return ResponseEntity
                .ok(ApiResponse.success("User profile fetched successfully", response));
    }
}
