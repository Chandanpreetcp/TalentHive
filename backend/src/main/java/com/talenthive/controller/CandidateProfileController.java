package com.talenthive.controller;

import com.talenthive.dto.request.CandidateProfileRequest;
import com.talenthive.dto.response.ApiResponse;
import com.talenthive.dto.response.CandidateProfileResponse;
import com.talenthive.service.CandidateProfileService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/candidate/profile")
public class CandidateProfileController {

    private final CandidateProfileService candidateProfileService;

    public CandidateProfileController(CandidateProfileService candidateProfileService) {
        this.candidateProfileService = candidateProfileService;
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('CANDIDATE', 'ADMIN')")
    public ResponseEntity<ApiResponse<CandidateProfileResponse>> getProfile(Authentication authentication) {
        CandidateProfileResponse profile = candidateProfileService.getProfileByCandidateEmail(authentication.getName());
        return ResponseEntity.ok(ApiResponse.success("Candidate profile retrieved successfully", profile));
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('CANDIDATE', 'ADMIN')")
    public ResponseEntity<ApiResponse<CandidateProfileResponse>> createProfile(
            Authentication authentication,
            @Valid @RequestBody CandidateProfileRequest request) {
        CandidateProfileResponse profile = candidateProfileService.createOrUpdateProfile(authentication.getName(), request);
        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(ApiResponse.success("Candidate profile saved successfully", profile));
    }

    @PutMapping
    @PreAuthorize("hasAnyRole('CANDIDATE', 'ADMIN')")
    public ResponseEntity<ApiResponse<CandidateProfileResponse>> updateProfile(
            Authentication authentication,
            @Valid @RequestBody CandidateProfileRequest request) {
        CandidateProfileResponse profile = candidateProfileService.updateProfile(authentication.getName(), request);
        return ResponseEntity.ok(ApiResponse.success("Candidate profile updated successfully", profile));
    }

    @GetMapping("/public/{id}")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<ApiResponse<CandidateProfileResponse>> getPublicProfile(@PathVariable Long id) {
        CandidateProfileResponse profile = candidateProfileService.getProfileById(id);
        return ResponseEntity.ok(ApiResponse.success("Public candidate profile retrieved successfully", profile));
    }
}

