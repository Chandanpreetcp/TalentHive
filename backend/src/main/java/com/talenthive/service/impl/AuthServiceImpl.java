package com.talenthive.service.impl;

import com.talenthive.dto.request.LoginRequest;
import com.talenthive.dto.request.RegisterRequest;
import com.talenthive.dto.response.AuthResponse;
import com.talenthive.dto.response.UserSummaryResponse;
import com.talenthive.exception.ResourceNotFoundException;
import com.talenthive.exception.UserAlreadyExistsException;
import com.talenthive.model.Role;
import com.talenthive.model.User;
import com.talenthive.repository.UserRepository;
import com.talenthive.security.JwtService;
import com.talenthive.security.UserDetailsImpl;
import com.talenthive.service.AuthService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthServiceImpl implements AuthService {

    private static final Logger log = LoggerFactory.getLogger(AuthServiceImpl.class);

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final AuthenticationManager authenticationManager;

    public AuthServiceImpl(UserRepository userRepository,
                           PasswordEncoder passwordEncoder,
                           JwtService jwtService,
                           AuthenticationManager authenticationManager) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.authenticationManager = authenticationManager;
    }

    @Override
    @Transactional
    public AuthResponse register(RegisterRequest request) {
        String normalizedEmail = request.getEmail().trim().toLowerCase();
        log.info("Incoming registration request for email: '{}' [Role: {}]", normalizedEmail, request.getRole());

        if (userRepository.existsByEmailIgnoreCase(normalizedEmail)) {
            log.warn("Registration rejected: Account with email '{}' already exists", normalizedEmail);
            throw new UserAlreadyExistsException("An account with email " + normalizedEmail + " already exists");
        }

        Role assignedRole = request.getRole();
        if (assignedRole == Role.ADMIN) {
            log.warn("Registration rejected: Unauthorized public admin registration attempted for email: '{}'", normalizedEmail);
            throw new IllegalArgumentException("Administrator accounts cannot be registered via public registration");
        }
        if (assignedRole == null) {
            assignedRole = Role.CANDIDATE;
        }

        User user = new User(
                normalizedEmail,
                passwordEncoder.encode(request.getPassword()),
                request.getFirstName().trim(),
                request.getLastName().trim(),
                request.getPhone() != null ? request.getPhone().trim() : null,
                assignedRole
        );

        User savedUser = userRepository.save(user);
        log.info("Registration successful: Account created for '{}' [Role: {}]", normalizedEmail, savedUser.getRole());

        UserDetailsImpl userDetails = UserDetailsImpl.build(savedUser);
        String token = jwtService.generateToken(userDetails);

        return new AuthResponse(
                token,
                jwtService.getExpirationTime(),
                UserSummaryResponse.fromEntity(savedUser)
        );
    }

    @Override
    @Transactional(readOnly = true)
    public AuthResponse login(LoginRequest request) {
        String normalizedEmail = request.getEmail() != null ? request.getEmail().trim().toLowerCase() : "";
        log.info("Incoming login attempt for email: '{}'", normalizedEmail);

        try {
            Authentication authentication = authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(normalizedEmail, request.getPassword())
            );

            UserDetailsImpl userDetails = (UserDetailsImpl) authentication.getPrincipal();

            User user = userRepository.findByEmailIgnoreCase(normalizedEmail)
                    .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + normalizedEmail));

            String token = jwtService.generateToken(userDetails);
            log.info("Login SUCCESS - User authenticated: '{}' [Role: {}]", normalizedEmail, user.getRole());

            return new AuthResponse(
                    token,
                    jwtService.getExpirationTime(),
                    UserSummaryResponse.fromEntity(user)
            );
        } catch (BadCredentialsException ex) {
            log.error("Login FAILED - Bad credentials for email: '{}'", normalizedEmail, ex);
            throw ex;
        } catch (AuthenticationException ex) {
            log.error("Login FAILED - Authentication error for email: '{}': {}", normalizedEmail, ex.getMessage(), ex);
            throw ex;
        } catch (Exception ex) {
            log.error("Login FAILED - Unexpected error for email: '{}'", normalizedEmail, ex);
            throw ex;
        }
    }

    @Override
    @Transactional(readOnly = true)
    public UserSummaryResponse getCurrentUser(String email) {
        User user = userRepository.findByEmailIgnoreCase(email.trim().toLowerCase())
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + email));

        return UserSummaryResponse.fromEntity(user);
    }
}
