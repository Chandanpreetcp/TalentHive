package com.talenthive.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.talenthive.config.DataInitializer;
import com.talenthive.dto.CandidateEducationDto;
import com.talenthive.dto.CandidateExperienceDto;
import com.talenthive.dto.CandidateSkillDto;
import com.talenthive.dto.request.CandidateProfileRequest;
import com.talenthive.dto.request.RegisterRequest;
import com.talenthive.model.Role;
import com.talenthive.repository.CandidateProfileRepository;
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

import java.util.List;

import static org.hamcrest.Matchers.*;
import static org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers.springSecurity;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@TestInstance(TestInstance.Lifecycle.PER_CLASS)
class CandidateProfileControllerTest {

    @Autowired
    private WebApplicationContext context;

    private MockMvc mockMvc;

    private final ObjectMapper objectMapper = new ObjectMapper();

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private CandidateProfileRepository candidateProfileRepository;

    @Autowired
    private DataInitializer dataInitializer;

    private String candidateToken;
    private String employerToken;

    @BeforeEach
    void setUp() throws Exception {
        mockMvc = MockMvcBuilders
                .webAppContextSetup(context)
                .apply(springSecurity())
                .build();

        candidateProfileRepository.deleteAll();
        userRepository.deleteAll();

        // Register Candidate
        RegisterRequest candReg = new RegisterRequest(
                "Aman", "Sharma", "aman.test@example.com", "Password123!", "+919876543210", Role.CANDIDATE
        );
        MvcResult candResult = mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(candReg)))
                .andExpect(status().isCreated())
                .andReturn();
        candidateToken = objectMapper.readTree(candResult.getResponse().getContentAsString())
                .path("data").path("token").asText();

        // Register Employer
        RegisterRequest empReg = new RegisterRequest(
                "Sarah", "Jenkins", "sarah.test@chanel.com", "Password123!", "+15559871234", Role.EMPLOYER
        );
        MvcResult empResult = mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(empReg)))
                .andExpect(status().isCreated())
                .andReturn();
        employerToken = objectMapper.readTree(empResult.getResponse().getContentAsString())
                .path("data").path("token").asText();
    }

    @AfterAll
    void tearDownAll() {
        candidateProfileRepository.deleteAll();
        dataInitializer.run();
    }

    @Test
    @DisplayName("GET /api/candidate/profile returns 200 with data: null when profile is not created yet")
    void getProfile_NoProfileYet_Success() throws Exception {
        mockMvc.perform(get("/api/candidate/profile")
                        .header("Authorization", "Bearer " + candidateToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success", is(true)))
                .andExpect(jsonPath("$.data", nullValue()));
    }

    @Test
    @DisplayName("POST /api/candidate/profile creates and saves complete profile with nested details")
    void createProfile_Success() throws Exception {
        CandidateProfileRequest request = new CandidateProfileRequest();
        request.setHeadline("Full Stack Engineer | React & Spring Boot");
        request.setSummary("Experienced developer building scalable microservices and clean user interfaces.");
        request.setCity("Bengaluru");
        request.setState("Karnataka");
        request.setCountry("India");
        request.setRemotePreference("HYBRID");
        request.setOpenToRelocation(true);
        request.setCurrentJobTitle("Software Engineer");
        request.setYearsOfExperience(4);
        request.setDesiredJobTitle("Senior Software Engineer");
        request.setDesiredJobType("Full-time");
        request.setExpectedSalary(2400000L);
        request.setExpectedSalaryCurrency("INR");
        request.setExpectedSalaryPeriod("YEARLY");
        request.setNoticePeriod("30 Days");
        request.setLinkedinUrl("https://linkedin.com/in/test-profile");
        request.setGithubUrl("https://github.com/test-profile");

        CandidateExperienceDto exp = new CandidateExperienceDto();
        exp.setJobTitle("Software Engineer");
        exp.setCompanyName("Tech Solutions");
        exp.setLocation("Bengaluru");
        exp.setWorkplaceType("Hybrid");
        exp.setStartDate("2021");
        exp.setEndDate("Present");
        exp.setCurrent(true);
        exp.setDescription("Building distributed systems");
        request.setExperiences(List.of(exp));

        CandidateEducationDto edu = new CandidateEducationDto();
        edu.setInstitution("Tech University");
        edu.setDegree("B.Tech");
        edu.setFieldOfStudy("Computer Science");
        edu.setStartDate("2017");
        edu.setEndDate("2021");
        edu.setGrade("8.5 CGPA");
        request.setEducations(List.of(edu));

        CandidateSkillDto skill1 = new CandidateSkillDto(null, "Java", "Expert", 4);
        CandidateSkillDto skill2 = new CandidateSkillDto(null, "React", "Advanced", 3);
        CandidateSkillDto skill3 = new CandidateSkillDto(null, "Spring Boot", "Expert", 4);
        request.setSkills(List.of(skill1, skill2, skill3));

        mockMvc.perform(post("/api/candidate/profile")
                        .header("Authorization", "Bearer " + candidateToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.success", is(true)))
                .andExpect(jsonPath("$.data.headline", is("Full Stack Engineer | React & Spring Boot")))
                .andExpect(jsonPath("$.data.city", is("Bengaluru")))
                .andExpect(jsonPath("$.data.experiences", hasSize(1)))
                .andExpect(jsonPath("$.data.experiences[0].companyName", is("Tech Solutions")))
                .andExpect(jsonPath("$.data.educations", hasSize(1)))
                .andExpect(jsonPath("$.data.educations[0].institution", is("Tech University")))
                .andExpect(jsonPath("$.data.skills", hasSize(3)))
                .andExpect(jsonPath("$.data.completionPercentage", greaterThan(50)));
    }

    @Test
    @DisplayName("GET /api/candidate/profile should be forbidden for EMPLOYER without candidate role")
    void getProfile_EmployerForbidden() throws Exception {
        mockMvc.perform(get("/api/candidate/profile")
                        .header("Authorization", "Bearer " + employerToken))
                .andExpect(status().isForbidden());
    }
}

