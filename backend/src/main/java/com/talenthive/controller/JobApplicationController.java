package com.talenthive.controller;

import com.talenthive.dto.request.ApplicationStatusUpdateRequest;
import com.talenthive.dto.request.CandidateInterviewResponseRequest;
import com.talenthive.dto.request.JobApplicationRequest;
import com.talenthive.dto.request.ScheduleInterviewRequest;
import com.talenthive.dto.response.ApiResponse;
import com.talenthive.dto.response.JobApplicationResponse;
import com.talenthive.model.ApplicationStatus;
import com.talenthive.service.JobApplicationService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/applications")
public class JobApplicationController {

    private final JobApplicationService applicationService;

    public JobApplicationController(JobApplicationService applicationService) {
        this.applicationService = applicationService;
    }

    // ==========================================
    // CANDIDATE ENDPOINTS
    // ==========================================

    @PostMapping("/apply")
    @PreAuthorize("hasAnyRole('CANDIDATE', 'ADMIN')")
    public ResponseEntity<ApiResponse<JobApplicationResponse>> applyForJob(
            Authentication authentication,
            @Valid @RequestBody JobApplicationRequest request) {
        JobApplicationResponse response = applicationService.applyForJob(authentication.getName(), request);
        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(ApiResponse.success("Application submitted successfully", response));
    }

    @GetMapping("/my")
    @PreAuthorize("hasAnyRole('CANDIDATE', 'ADMIN')")
    public ResponseEntity<ApiResponse<List<JobApplicationResponse>>> getMyApplications(
            Authentication authentication,
            @RequestParam(required = false) ApplicationStatus status) {
        List<JobApplicationResponse> list = applicationService.getCandidateApplications(authentication.getName(), status);
        return ResponseEntity.ok(ApiResponse.success("Applications retrieved successfully", list));
    }

    @GetMapping("/{id}")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<ApiResponse<JobApplicationResponse>> getApplication(
            Authentication authentication,
            @PathVariable Long id) {
        JobApplicationResponse response = applicationService.getApplicationById(id, authentication.getName());
        return ResponseEntity.ok(ApiResponse.success("Application retrieved successfully", response));
    }

    @PostMapping("/{id}/withdraw")
    @PreAuthorize("hasAnyRole('CANDIDATE', 'ADMIN')")
    public ResponseEntity<ApiResponse<JobApplicationResponse>> withdrawApplication(
            Authentication authentication,
            @PathVariable Long id) {
        JobApplicationResponse response = applicationService.withdrawApplication(id, authentication.getName());
        return ResponseEntity.ok(ApiResponse.success("Application withdrawn successfully", response));
    }

    @PostMapping("/{id}/interview-response")
    @PreAuthorize("hasAnyRole('CANDIDATE', 'ADMIN')")
    public ResponseEntity<ApiResponse<JobApplicationResponse>> respondToInterview(
            Authentication authentication,
            @PathVariable Long id,
            @Valid @RequestBody CandidateInterviewResponseRequest request) {
        JobApplicationResponse response = applicationService.respondToInterview(id, authentication.getName(), request);
        return ResponseEntity.ok(ApiResponse.success("Interview response recorded successfully", response));
    }

    // ==========================================
    // EMPLOYER ENDPOINTS
    // ==========================================

    @GetMapping("/employer")
    @PreAuthorize("hasAnyRole('EMPLOYER', 'ADMIN')")
    public ResponseEntity<ApiResponse<List<JobApplicationResponse>>> getEmployerApplications(
            Authentication authentication,
            @RequestParam(required = false) Long jobId,
            @RequestParam(required = false) ApplicationStatus status) {
        List<JobApplicationResponse> list = applicationService.getEmployerApplications(authentication.getName(), jobId, status);
        return ResponseEntity.ok(ApiResponse.success("Employer applicants retrieved successfully", list));
    }

    @GetMapping("/job/{jobId}")
    @PreAuthorize("hasAnyRole('EMPLOYER', 'ADMIN')")
    public ResponseEntity<ApiResponse<List<JobApplicationResponse>>> getApplicantsByJob(
            Authentication authentication,
            @PathVariable Long jobId,
            @RequestParam(required = false) ApplicationStatus status) {
        List<JobApplicationResponse> list = applicationService.getEmployerApplications(authentication.getName(), jobId, status);
        return ResponseEntity.ok(ApiResponse.success("Job applicants retrieved successfully", list));
    }

    @PutMapping("/{id}/status")
    @PreAuthorize("hasAnyRole('EMPLOYER', 'ADMIN')")
    public ResponseEntity<ApiResponse<JobApplicationResponse>> updateStatus(
            Authentication authentication,
            @PathVariable Long id,
            @Valid @RequestBody ApplicationStatusUpdateRequest request) {
        JobApplicationResponse response = applicationService.updateApplicationStatus(id, authentication.getName(), request);
        return ResponseEntity.ok(ApiResponse.success("Application status updated successfully", response));
    }

    @PostMapping("/{id}/schedule-interview")
    @PreAuthorize("hasAnyRole('EMPLOYER', 'ADMIN')")
    public ResponseEntity<ApiResponse<JobApplicationResponse>> scheduleInterview(
            Authentication authentication,
            @PathVariable Long id,
            @Valid @RequestBody ScheduleInterviewRequest request) {
        JobApplicationResponse response = applicationService.scheduleInterview(id, authentication.getName(), request);
        return ResponseEntity.ok(ApiResponse.success("Interview scheduled successfully", response));
    }

    @PostMapping("/{id}/offer")
    @PreAuthorize("hasAnyRole('EMPLOYER', 'ADMIN')")
    public ResponseEntity<ApiResponse<JobApplicationResponse>> extendOffer(
            Authentication authentication,
            @PathVariable Long id,
            @Valid @RequestBody com.talenthive.dto.request.OfferExtendRequest request) {
        JobApplicationResponse response = applicationService.extendOffer(id, authentication.getName(), request);
        return ResponseEntity.ok(ApiResponse.success("Job offer extended successfully", response));
    }

    @PostMapping("/{id}/offer-response")
    @PreAuthorize("hasAnyRole('CANDIDATE', 'ADMIN')")
    public ResponseEntity<ApiResponse<JobApplicationResponse>> respondToOffer(
            Authentication authentication,
            @PathVariable Long id,
            @Valid @RequestBody com.talenthive.dto.request.OfferResponseRequest request) {
        JobApplicationResponse response = applicationService.respondToOffer(id, authentication.getName(), request);
        return ResponseEntity.ok(ApiResponse.success("Offer response recorded successfully", response));
    }
}

