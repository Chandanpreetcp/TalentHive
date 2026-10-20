package com.talenthive.service;

import com.talenthive.dto.request.LoginRequest;
import com.talenthive.dto.request.RegisterRequest;
import com.talenthive.dto.response.AuthResponse;
import com.talenthive.dto.response.UserSummaryResponse;

public interface AuthService {

    AuthResponse register(RegisterRequest request);

    AuthResponse login(LoginRequest request);

    UserSummaryResponse getCurrentUser(String email);
}
