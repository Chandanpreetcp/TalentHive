package com.talenthive.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.talenthive.dto.request.LoginRequest;
import com.talenthive.dto.request.RegisterRequest;
import com.talenthive.model.Role;
import com.talenthive.repository.UserRepository;
import com.talenthive.config.DataInitializer;
import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.TestInstance;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.context.WebApplicationContext;

import static org.hamcrest.Matchers.*;
import static org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers.springSecurity;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@TestInstance(TestInstance.Lifecycle.PER_CLASS)
class AuthControllerTest {

    @Autowired
    private WebApplicationContext context;

    private MockMvc mockMvc;

    private final ObjectMapper objectMapper = new ObjectMapper();

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private com.talenthive.TestDatabaseCleaner cleaner;

    @Autowired
    private DataInitializer dataInitializer;

    @BeforeEach
    void setUp() {
        mockMvc = MockMvcBuilders
                .webAppContextSetup(context)
                .apply(springSecurity())
                .build();
        cleaner.clean();
    }

    @AfterAll
    void tearDownAll() {
        dataInitializer.run();
    }

    @Test
    @DisplayName("POST /api/auth/register should successfully register candidate and return token")
    void register_Candidate_Success() throws Exception {
        RegisterRequest request = new RegisterRequest(
                "Aman",
                "Sharma",
                "aman.sharma@example.com",
                "SecurePassword123!",
                "+919876543210",
                Role.CANDIDATE
        );

        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.success", is(true)))
                .andExpect(jsonPath("$.data.token", notNullValue()))
                .andExpect(jsonPath("$.data.tokenType", is("Bearer")))
                .andExpect(jsonPath("$.data.user.email", is("aman.sharma@example.com")))
                .andExpect(jsonPath("$.data.user.role", is("CANDIDATE")));
    }

    @Test
    @DisplayName("POST /api/auth/register should successfully register employer and return token")
    void register_Employer_Success() throws Exception {
        RegisterRequest request = new RegisterRequest(
                "Rajesh",
                "Verma",
                "rajesh.verma@company.com",
                "SecurePassword123!",
                "+919876543211",
                Role.EMPLOYER
        );

        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.success", is(true)))
                .andExpect(jsonPath("$.data.token", notNullValue()))
                .andExpect(jsonPath("$.data.user.email", is("rajesh.verma@company.com")))
                .andExpect(jsonPath("$.data.user.role", is("EMPLOYER")));
    }

    @Test
    @DisplayName("POST /api/auth/register should fail with 409 when email is already registered")
    void register_DuplicateEmail_Conflict() throws Exception {
        RegisterRequest first = new RegisterRequest(
                "Aman", "Sharma", "aman.sharma@example.com", "Password123!", null, Role.CANDIDATE
        );
        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(first)))
                .andExpect(status().isCreated());

        RegisterRequest duplicate = new RegisterRequest(
                "Another", "User", "aman.sharma@example.com", "Password123!", null, Role.CANDIDATE
        );

        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(duplicate)))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.success", is(false)))
                .andExpect(jsonPath("$.message", containsString("already exists")));
    }

    @Test
    @DisplayName("POST /api/auth/register should fail with 400 when validation constraints fail")
    void register_InvalidPayload_BadRequest() throws Exception {
        RegisterRequest invalid = new RegisterRequest(
                "", "", "not-an-email", "short", null, null
        );

        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(invalid)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.success", is(false)))
                .andExpect(jsonPath("$.data.email", notNullValue()))
                .andExpect(jsonPath("$.data.password", notNullValue()));
    }

    @Test
    @DisplayName("POST /api/auth/login should authenticate user and return token")
    void login_Success() throws Exception {
        RegisterRequest register = new RegisterRequest(
                "Kiran", "Patel", "kiran.patel@example.com", "MyPassword123!", null, Role.CANDIDATE
        );
        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(register)))
                .andExpect(status().isCreated());

        LoginRequest login = new LoginRequest("kiran.patel@example.com", "MyPassword123!");

        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(login)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success", is(true)))
                .andExpect(jsonPath("$.data.token", notNullValue()))
                .andExpect(jsonPath("$.data.user.email", is("kiran.patel@example.com")));
    }

    @Test
    @DisplayName("POST /api/auth/login should return 401 on wrong password")
    void login_WrongPassword_Unauthorized() throws Exception {
        RegisterRequest register = new RegisterRequest(
                "Kiran", "Patel", "kiran.patel@example.com", "MyPassword123!", null, Role.CANDIDATE
        );
        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(register)))
                .andExpect(status().isCreated());

        LoginRequest login = new LoginRequest("kiran.patel@example.com", "WrongPassword!");

        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(login)))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.success", is(false)));
    }

    @Test
    @DisplayName("GET /api/auth/me should return current user profile when valid Bearer token provided")
    void getCurrentUser_Authenticated_Success() throws Exception {
        RegisterRequest register = new RegisterRequest(
                "Rohit", "Singh", "rohit.singh@example.com", "StrongPassword123!", "+919876543219", Role.EMPLOYER
        );

        MvcResult result = mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(register)))
                .andExpect(status().isCreated())
                .andReturn();

        String responseBody = result.getResponse().getContentAsString();
        String token = objectMapper.readTree(responseBody).path("data").path("token").asText();

        mockMvc.perform(get("/api/auth/me")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success", is(true)))
                .andExpect(jsonPath("$.data.email", is("rohit.singh@example.com")))
                .andExpect(jsonPath("$.data.role", is("EMPLOYER")));
    }

    @Test
    @DisplayName("GET /api/auth/me should return 401 when no token is provided")
    void getCurrentUser_Unauthenticated_Unauthorized() throws Exception {
        mockMvc.perform(get("/api/auth/me"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.success", is(false)));
    }
}
