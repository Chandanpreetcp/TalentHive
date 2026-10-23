package com.talenthive.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.talenthive.config.DataInitializer;
import com.talenthive.dto.request.CompanyProfileRequest;
import com.talenthive.dto.request.LoginRequest;
import com.talenthive.dto.request.RegisterRequest;
import com.talenthive.model.Role;
import com.talenthive.repository.CompanyProfileRepository;
import com.talenthive.repository.UserRepository;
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
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@TestInstance(TestInstance.Lifecycle.PER_CLASS)
class CompanyProfileControllerTest {

    @Autowired
    private WebApplicationContext context;

    private MockMvc mockMvc;

    private final ObjectMapper objectMapper = new ObjectMapper();

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private CompanyProfileRepository companyProfileRepository;

    @Autowired
    private DataInitializer dataInitializer;

    private String employerToken;
    private String candidateToken;

    @BeforeEach
    void setUp() throws Exception {
        mockMvc = MockMvcBuilders
                .webAppContextSetup(context)
                .apply(springSecurity())
                .build();

        companyProfileRepository.deleteAll();
        userRepository.deleteAll();

        // Register Employer
        RegisterRequest employerReg = new RegisterRequest(
                "Sarah", "Jenkins", "sarah.j@chanel.com", "Password123!", "+919876543210", Role.EMPLOYER
        );
        MvcResult empResult = mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(employerReg)))
                .andExpect(status().isCreated())
                .andReturn();
        employerToken = objectMapper.readTree(empResult.getResponse().getContentAsString())
                .path("data").path("token").asText();

        // Register Candidate
        RegisterRequest candReg = new RegisterRequest(
                "Aman", "Sharma", "aman.sharma@example.com", "Password123!", null, Role.CANDIDATE
        );
        MvcResult candResult = mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(candReg)))
                .andExpect(status().isCreated())
                .andReturn();
        candidateToken = objectMapper.readTree(candResult.getResponse().getContentAsString())
                .path("data").path("token").asText();
    }

    @AfterAll
    void tearDownAll() {
        companyProfileRepository.deleteAll();
        dataInitializer.run();
    }

    @Test
    @DisplayName("GET /api/employer/company-profile should return 200 with data: null when no profile created yet")
    void getProfile_NoProfileYet_Success() throws Exception {
        mockMvc.perform(get("/api/employer/company-profile")
                        .header("Authorization", "Bearer " + employerToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success", is(true)))
                .andExpect(jsonPath("$.data", nullValue()));
    }

    @Test
    @DisplayName("POST /api/employer/company-profile should create company profile successfully")
    void createProfile_Success() throws Exception {
        CompanyProfileRequest request = new CompanyProfileRequest(
                "Chanel Global",
                "https://images.unsplash.com/photo-1542744094-3a31f272c490",
                "Fashion & Luxury",
                "501-1000",
                "Leading global luxury and high fashion house.",
                "Paris, France",
                "https://www.chanel.com",
                "careers@chanel.com",
                "+33123456789"
        );

        mockMvc.perform(post("/api/employer/company-profile")
                        .header("Authorization", "Bearer " + employerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.success", is(true)))
                .andExpect(jsonPath("$.data.companyName", is("Chanel Global")))
                .andExpect(jsonPath("$.data.industry", is("Fashion & Luxury")))
                .andExpect(jsonPath("$.data.companySize", is("501-1000")))
                .andExpect(jsonPath("$.data.officeLocation", is("Paris, France")))
                .andExpect(jsonPath("$.data.website", is("https://www.chanel.com")))
                .andExpect(jsonPath("$.data.contactEmail", is("careers@chanel.com")));
    }

    @Test
    @DisplayName("GET /api/employer/company-profile should return profile after creation")
    void getProfile_AfterCreation_Success() throws Exception {
        CompanyProfileRequest request = new CompanyProfileRequest(
                "Chanel Global",
                null,
                "Fashion & Luxury",
                "501-1000",
                "Luxury goods and haute couture.",
                "Paris, France",
                "https://www.chanel.com",
                "careers@chanel.com",
                null
        );

        mockMvc.perform(post("/api/employer/company-profile")
                        .header("Authorization", "Bearer " + employerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated());

        mockMvc.perform(get("/api/employer/company-profile")
                        .header("Authorization", "Bearer " + employerToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success", is(true)))
                .andExpect(jsonPath("$.data.companyName", is("Chanel Global")))
                .andExpect(jsonPath("$.data.employerEmail", is("sarah.j@chanel.com")));
    }

    @Test
    @DisplayName("PUT /api/employer/company-profile should update existing profile")
    void updateProfile_Success() throws Exception {
        CompanyProfileRequest initial = new CompanyProfileRequest(
                "Chanel",
                null,
                "Fashion",
                "201-500",
                "Description",
                "London, UK",
                "https://chanel.com",
                "info@chanel.com",
                null
        );

        mockMvc.perform(post("/api/employer/company-profile")
                        .header("Authorization", "Bearer " + employerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(initial)))
                .andExpect(status().isCreated());

        CompanyProfileRequest updated = new CompanyProfileRequest(
                "Chanel International",
                "https://example.com/new-logo.png",
                "Fashion & Luxury Goods",
                "1000+",
                "Updated premium description.",
                "New York, USA",
                "https://chanel-careers.com",
                "jobs@chanel.com",
                "+12125550199"
        );

        mockMvc.perform(put("/api/employer/company-profile")
                        .header("Authorization", "Bearer " + employerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(updated)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success", is(true)))
                .andExpect(jsonPath("$.data.companyName", is("Chanel International")))
                .andExpect(jsonPath("$.data.companySize", is("1000+")))
                .andExpect(jsonPath("$.data.officeLocation", is("New York, USA")))
                .andExpect(jsonPath("$.data.contactPhone", is("+12125550199")));
    }

    @Test
    @DisplayName("GET /api/employer/company-profile should deny access for CANDIDATE role with 403")
    void candidateAccess_Denied() throws Exception {
        mockMvc.perform(get("/api/employer/company-profile")
                        .header("Authorization", "Bearer " + candidateToken))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.success", is(false)));
    }

    @Test
    @DisplayName("GET /api/employer/company-profile should deny unauthenticated access with 401")
    void unauthenticatedAccess_Denied() throws Exception {
        mockMvc.perform(get("/api/employer/company-profile"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.success", is(false)));
    }

    @Test
    @DisplayName("POST /api/employer/company-profile should return 400 when required fields are missing")
    void createProfile_ValidationFailed() throws Exception {
        CompanyProfileRequest invalid = new CompanyProfileRequest(
                "", // empty company name
                null,
                "", // empty industry
                "", // empty size
                null,
                "", // empty location
                null,
                "not-an-email", // invalid email
                null
        );

        mockMvc.perform(post("/api/employer/company-profile")
                        .header("Authorization", "Bearer " + employerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(invalid)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.success", is(false)))
                .andExpect(jsonPath("$.data.companyName", notNullValue()))
                .andExpect(jsonPath("$.data.industry", notNullValue()));
    }
}
