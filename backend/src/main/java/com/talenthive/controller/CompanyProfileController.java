package com.talenthive.controller;

import com.talenthive.dto.request.CompanyProfileRequest;
import com.talenthive.dto.response.ApiResponse;
import com.talenthive.dto.response.CompanyProfileResponse;
import com.talenthive.service.CompanyProfileService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/employer/company-profile")
@PreAuthorize("hasAnyRole('EMPLOYER', 'ADMIN')")
public class CompanyProfileController {

    private final CompanyProfileService companyProfileService;

    public CompanyProfileController(CompanyProfileService companyProfileService) {
        this.companyProfileService = companyProfileService;
    }

    @GetMapping
    public ResponseEntity<ApiResponse<CompanyProfileResponse>> getProfile(Authentication authentication) {
        CompanyProfileResponse profile = companyProfileService.getProfileByEmployerEmail(authentication.getName());
        return ResponseEntity.ok(ApiResponse.success("Company profile retrieved successfully", profile));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<CompanyProfileResponse>> createProfile(
            Authentication authentication,
            @Valid @RequestBody CompanyProfileRequest request) {
        CompanyProfileResponse profile = companyProfileService.createProfile(authentication.getName(), request);
        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(ApiResponse.success("Company profile created successfully", profile));
    }

    @PutMapping
    public ResponseEntity<ApiResponse<CompanyProfileResponse>> updateProfile(
            Authentication authentication,
            @Valid @RequestBody CompanyProfileRequest request) {
        CompanyProfileResponse profile = companyProfileService.updateProfile(authentication.getName(), request);
        return ResponseEntity.ok(ApiResponse.success("Company profile updated successfully", profile));
    }
}
