package com.talenthive.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.talenthive.config.DataInitializer;
import com.talenthive.dto.request.CompanyProfileRequest;
import com.talenthive.dto.request.LoginRequest;
import com.talenthive.dto.request.RegisterRequest;
import com.talenthive.dto.request.WorkforceRequirementRequest;
import com.talenthive.model.RequirementStatus;
import com.talenthive.model.Role;
import com.talenthive.repository.CompanyProfileRepository;
import com.talenthive.repository.UserRepository;
import com.talenthive.repository.WorkforceRequirementRepository;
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
class WorkforceRequirementControllerTest {

    @Autowired
    private WebApplicationContext context;

    private MockMvc mockMvc;

    private final ObjectMapper objectMapper = new ObjectMapper();

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private CompanyProfileRepository companyProfileRepository;

    @Autowired
    private WorkforceRequirementRepository requirementRepository;

    @Autowired
    private com.talenthive.TestDatabaseCleaner cleaner;

    @Autowired
    private org.springframework.security.crypto.password.PasswordEncoder passwordEncoder;

    @Autowired
    private DataInitializer dataInitializer;

    private String employerToken;
    private String secondEmployerToken;
    private String candidateToken;

    @BeforeEach
    void setUp() throws Exception {
        mockMvc = MockMvcBuilders
                .webAppContextSetup(context)
                .apply(springSecurity())
                .build();

        cleaner.clean();

        // 1. Register Employer 1
        RegisterRequest empReq = new RegisterRequest(
                "Sarah", "Jenkins", "sarah.j@chanel.com", "Password123!", "+919876543210", Role.EMPLOYER
        );
        MvcResult empResult = mockMvc.perform(post("/api/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(empReq)))
                .andExpect(status().isCreated())
                .andReturn();
        employerToken = objectMapper.readTree(empResult.getResponse().getContentAsString())
                .path("data").path("token").asText();

        // Create Company Profile for Employer 1
        CompanyProfileRequest profileRequest = new CompanyProfileRequest(
                "Chanel Global",
                "https://images.unsplash.com/photo-1541701494587-cb58502866ab",
                "Fashion & Luxury",
                "1000+ employees (Global Corporation)",
                "Iconic luxury fashion brand specializing in Haute Couture.",
                "Neuilly-sur-Seine, France",
                "https://chanel.com",
                "contact@chanel.com",
                "+33140000000"
        );
        mockMvc.perform(post("/api/employer/company-profile")
                .header("Authorization", "Bearer " + employerToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(profileRequest)))
                .andExpect(status().isCreated());

        // 2. Register Employer 2 (Different Company)
        RegisterRequest emp2Req = new RegisterRequest(
                "Mark", "Zucker", "mark.z@meta.com", "Password123!", "+919876543211", Role.EMPLOYER
        );
        MvcResult emp2Result = mockMvc.perform(post("/api/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(emp2Req)))
                .andExpect(status().isCreated())
                .andReturn();
        secondEmployerToken = objectMapper.readTree(emp2Result.getResponse().getContentAsString())
                .path("data").path("token").asText();

        CompanyProfileRequest profileRequest2 = new CompanyProfileRequest(
                "Meta Platforms",
                "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe",
                "Technology & Software",
                "1000+ employees (Global Corporation)",
                "Building social technology.",
                "Menlo Park, California",
                "https://meta.com",
                "contact@meta.com",
                "+16505434800"
        );
        mockMvc.perform(post("/api/employer/company-profile")
                .header("Authorization", "Bearer " + secondEmployerToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(profileRequest2)))
                .andExpect(status().isCreated());

        // 3. Register Candidate
        RegisterRequest candReq = new RegisterRequest(
                "Aman", "Sharma", "aman.sharma@example.com", "Password123!", "+919876543212", Role.CANDIDATE
        );
        MvcResult candResult = mockMvc.perform(post("/api/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(candReq)))
                .andExpect(status().isCreated())
                .andReturn();
        candidateToken = objectMapper.readTree(candResult.getResponse().getContentAsString())
                .path("data").path("token").asText();
    }

    @AfterAll
    void tearDown() {
        cleaner.clean();
        dataInitializer.run();
    }

    @Test
    @DisplayName("Employer can create a requirement draft, refresh/query, and see it persisted")
    void testCreateRequirementDraftAndRetrieve() throws Exception {
        WorkforceRequirementRequest request = new WorkforceRequirementRequest(
                "Senior Full Stack Java Engineer",
                "Full-time",
                "Engineering & Technology",
                "Lead Backend Developer",
                3,
                "Looking for a seasoned backend engineer with Spring Boot and React experience.",
                RequirementStatus.DRAFT
        );

        MvcResult createResult = mockMvc.perform(post("/api/employer/requirements")
                .header("Authorization", "Bearer " + employerToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.title").value("Senior Full Stack Java Engineer"))
                .andExpect(jsonPath("$.data.opportunityType").value("Full-time"))
                .andExpect(jsonPath("$.data.department").value("Engineering & Technology"))
                .andExpect(jsonPath("$.data.jobRole").value("Lead Backend Developer"))
                .andExpect(jsonPath("$.data.openings").value(3))
                .andExpect(jsonPath("$.data.status").value("DRAFT"))
                .andExpect(jsonPath("$.data.companyName").value("Chanel Global"))
                .andReturn();

        String requirementId = objectMapper.readTree(createResult.getResponse().getContentAsString())
                .path("data").path("id").asText();

        // Now query all requirements (simulating page reload/refresh)
        mockMvc.perform(get("/api/employer/requirements")
                .header("Authorization", "Bearer " + employerToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data", hasSize(1)))
                .andExpect(jsonPath("$.data[0].id").value(Long.valueOf(requirementId)))
                .andExpect(jsonPath("$.data[0].title").value("Senior Full Stack Java Engineer"))
                .andExpect(jsonPath("$.data[0].status").value("DRAFT"));

        // Query by specific id
        mockMvc.perform(get("/api/employer/requirements/" + requirementId)
                .header("Authorization", "Bearer " + employerToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.id").value(Long.valueOf(requirementId)))
                .andExpect(jsonPath("$.data.jobRole").value("Lead Backend Developer"));
    }

    @Test
    @DisplayName("Employer can update and post a requirement draft")
    void testUpdateAndPostRequirement() throws Exception {
        WorkforceRequirementRequest createRequest = new WorkforceRequirementRequest(
                "Junior Designer",
                "Part-time",
                "Product & Design",
                "UI Designer",
                1,
                "Initial description draft.",
                RequirementStatus.DRAFT
        );

        MvcResult createResult = mockMvc.perform(post("/api/employer/requirements")
                .header("Authorization", "Bearer " + employerToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(createRequest)))
                .andExpect(status().isCreated())
                .andReturn();

        String requirementId = objectMapper.readTree(createResult.getResponse().getContentAsString())
                .path("data").path("id").asText();

        // Update fields
        WorkforceRequirementRequest updateRequest = new WorkforceRequirementRequest(
                "Lead Product Designer",
                "Full-time",
                "Product & Design",
                "Principal UI/UX Designer",
                2,
                "Updated description with full design system responsibilities.",
                RequirementStatus.DRAFT
        );

        mockMvc.perform(put("/api/employer/requirements/" + requirementId)
                .header("Authorization", "Bearer " + employerToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(updateRequest)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.title").value("Lead Product Designer"))
                .andExpect(jsonPath("$.data.jobRole").value("Principal UI/UX Designer"))
                .andExpect(jsonPath("$.data.openings").value(2));

        // Post requirement
        mockMvc.perform(post("/api/employer/requirements/" + requirementId + "/post")
                .header("Authorization", "Bearer " + employerToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.status").value("POSTED"))
                .andExpect(jsonPath("$.data.postedAt").isNotEmpty());
    }

    @Test
    @DisplayName("Employer can delete a requirement")
    void testDeleteRequirement() throws Exception {
        WorkforceRequirementRequest request = new WorkforceRequirementRequest(
                "Temporary Role",
                "Contract",
                "Operations",
                "Coordinator",
                1,
                "Temporary coordinator opening.",
                RequirementStatus.DRAFT
        );

        MvcResult createResult = mockMvc.perform(post("/api/employer/requirements")
                .header("Authorization", "Bearer " + employerToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated())
                .andReturn();

        String requirementId = objectMapper.readTree(createResult.getResponse().getContentAsString())
                .path("data").path("id").asText();

        // Soft Delete
        mockMvc.perform(delete("/api/employer/requirements/" + requirementId)
                .header("Authorization", "Bearer " + employerToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true));

        // Confirm not found in active list
        mockMvc.perform(get("/api/employer/requirements/" + requirementId)
                .header("Authorization", "Bearer " + employerToken))
                .andExpect(status().isNotFound());

        mockMvc.perform(get("/api/employer/requirements")
                .header("Authorization", "Bearer " + employerToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data", hasSize(0)));

        // Verify record still exists in database with deleted=true and deletedAt set (Soft Delete verification)
        var dbRecord = requirementRepository.findById(Long.valueOf(requirementId)).orElseThrow();
        org.junit.jupiter.api.Assertions.assertTrue(dbRecord.isDeleted());
        org.junit.jupiter.api.Assertions.assertNotNull(dbRecord.getDeletedAt());

        // Verify available in Trash endpoint
        mockMvc.perform(get("/api/employer/requirements/trash")
                .header("Authorization", "Bearer " + employerToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data", hasSize(1)))
                .andExpect(jsonPath("$.data[0].id").value(Long.valueOf(requirementId)))
                .andExpect(jsonPath("$.data[0].deleted").value(true));

        // Restore requirement
        mockMvc.perform(post("/api/employer/requirements/" + requirementId + "/restore")
                .header("Authorization", "Bearer " + employerToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.deleted").value(false));

        // Confirm active list now has the restored requirement
        mockMvc.perform(get("/api/employer/requirements")
                .header("Authorization", "Bearer " + employerToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data", hasSize(1)))
                .andExpect(jsonPath("$.data[0].id").value(Long.valueOf(requirementId)));

        // Confirm Trash is now empty
        mockMvc.perform(get("/api/employer/requirements/trash")
                .header("Authorization", "Bearer " + employerToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data", hasSize(0)));
    }

    @Test
    @DisplayName("Strict Company Isolation: Another company cannot see, update, post, or delete requirements")
    void testStrictCompanyIsolation() throws Exception {
        // Company 1 (Chanel) creates a requirement
        WorkforceRequirementRequest request = new WorkforceRequirementRequest(
                "Chanel Luxury Merchandiser",
                "Full-time",
                "Fashion & Merchandising",
                "Visual Merchandiser",
                2,
                "Manage boutique displays and luxury store aesthetics.",
                RequirementStatus.DRAFT
        );

        MvcResult createResult = mockMvc.perform(post("/api/employer/requirements")
                .header("Authorization", "Bearer " + employerToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated())
                .andReturn();

        String requirementId = objectMapper.readTree(createResult.getResponse().getContentAsString())
                .path("data").path("id").asText();

        // Company 2 (Meta) lists requirements -> should NOT see Chanel's requirement
        mockMvc.perform(get("/api/employer/requirements")
                .header("Authorization", "Bearer " + secondEmployerToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data", hasSize(0)));

        // Company 2 attempts to get Company 1's requirement by ID -> 404 Not Found
        mockMvc.perform(get("/api/employer/requirements/" + requirementId)
                .header("Authorization", "Bearer " + secondEmployerToken))
                .andExpect(status().isNotFound());

        // Company 2 attempts to update Company 1's requirement -> 404 Not Found
        WorkforceRequirementRequest hijackRequest = new WorkforceRequirementRequest(
                "Hijacked Requirement",
                "Full-time",
                "Engineering",
                "Hacker",
                1,
                "Hijacked",
                RequirementStatus.DRAFT
        );
        mockMvc.perform(put("/api/employer/requirements/" + requirementId)
                .header("Authorization", "Bearer " + secondEmployerToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(hijackRequest)))
                .andExpect(status().isNotFound());

        // Company 2 attempts to post Company 1's requirement -> 404 Not Found
        mockMvc.perform(post("/api/employer/requirements/" + requirementId + "/post")
                .header("Authorization", "Bearer " + secondEmployerToken))
                .andExpect(status().isNotFound());

        // Company 2 attempts to delete Company 1's requirement -> 404 Not Found
        mockMvc.perform(delete("/api/employer/requirements/" + requirementId)
                .header("Authorization", "Bearer " + secondEmployerToken))
                .andExpect(status().isNotFound());
    }

    @Test
    @DisplayName("Candidate cannot access employer workforce requirement endpoints (403 Forbidden)")
    void testCandidateForbidden() throws Exception {
        mockMvc.perform(get("/api/employer/requirements")
                .header("Authorization", "Bearer " + candidateToken))
                .andExpect(status().isForbidden());
    }

    @Test
    @DisplayName("Admin can create requirement and it defaults to TalentHive direct listing")
    void testAdminCanCreateRequirement() throws Exception {
        com.talenthive.model.User admin = new com.talenthive.model.User("admin@talenthive.com", passwordEncoder.encode("Admin@2026!"), "Alex", "Admin", "+919876500001", Role.ADMIN);
        admin.setStatus(com.talenthive.model.UserStatus.ACTIVE);
        userRepository.save(admin);

        LoginRequest loginRequest = new LoginRequest("admin@talenthive.com", "Admin@2026!");
        MvcResult loginResult = mockMvc.perform(post("/api/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(loginRequest)))
                .andExpect(status().isOk())
                .andReturn();
        String adminToken = objectMapper.readTree(loginResult.getResponse().getContentAsString())
                .path("data").path("token").asText();

        WorkforceRequirementRequest createReq = new WorkforceRequirementRequest(
                "Platform Reliability Architect",
                "Full-time",
                "Infrastructure",
                "Principal Architect",
                2,
                "Lead cloud scale infrastructure.",
                RequirementStatus.POSTED
        );

        mockMvc.perform(post("/api/employer/requirements")
                .header("Authorization", "Bearer " + adminToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(createReq)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.companyName").value("TalentHive"))
                .andExpect(jsonPath("$.data.postedByAdmin").value(true));
    }

    @Test
    @DisplayName("Admin can create TalentHive requirement from employer request via Admin endpoint")
    void testAdminCreateTalentHiveRequirementFromEmployerRequest() throws Exception {
        // First employer creates a requirement with FOR_TALENTHIVE
        WorkforceRequirementRequest empReq = new WorkforceRequirementRequest(
                "Senior AI Engineer",
                "Full-time",
                "AI / ML",
                "Lead ML Engineer",
                1,
                "Build state-of-the-art LLM systems.",
                RequirementStatus.POSTED
        );
        empReq.setPostingTarget(com.talenthive.model.PostingTarget.FOR_TALENTHIVE);
        empReq.setHiringType(com.talenthive.model.HiringType.THRU_TALENTHIVE);

        MvcResult createRes = mockMvc.perform(post("/api/employer/requirements")
                .header("Authorization", "Bearer " + employerToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(empReq)))
                .andExpect(status().isCreated())
                .andReturn();
        Long sourceJobId = objectMapper.readTree(createRes.getResponse().getContentAsString())
                .path("data").path("id").asLong();

        // Create Admin user and login
        com.talenthive.model.User admin = new com.talenthive.model.User("admin@talenthive.com", passwordEncoder.encode("Admin@2026!"), "Alex", "Admin", "+919876500001", Role.ADMIN);
        admin.setStatus(com.talenthive.model.UserStatus.ACTIVE);
        userRepository.save(admin);

        LoginRequest loginRequest = new LoginRequest("admin@talenthive.com", "Admin@2026!");
        MvcResult loginResult = mockMvc.perform(post("/api/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(loginRequest)))
                .andExpect(status().isOk())
                .andReturn();
        String adminToken = objectMapper.readTree(loginResult.getResponse().getContentAsString())
                .path("data").path("token").asText();

        // Admin calls /api/admin/jobs/{id}/create-talenthive-requirement
        mockMvc.perform(post("/api/admin/jobs/" + sourceJobId + "/create-talenthive-requirement")
                .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.companyName").value("TalentHive"))
                .andExpect(jsonPath("$.data.clientCompanyName").value("Chanel Global"))
                .andExpect(jsonPath("$.data.sourceRequirementId").value(sourceJobId))
                .andExpect(jsonPath("$.data.postedByAdmin").value(true));
    }
}
