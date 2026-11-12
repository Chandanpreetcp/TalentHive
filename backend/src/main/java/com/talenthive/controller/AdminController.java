package com.talenthive.controller;

import com.talenthive.dto.request.*;
import com.talenthive.dto.response.AdminMetricsResponse;
import com.talenthive.dto.response.ApiResponse;
import com.talenthive.dto.response.CompanyProfileResponse;
import com.talenthive.dto.response.UserSummaryResponse;
import com.talenthive.dto.response.WorkforceRequirementResponse;
import com.talenthive.model.AuditLog;
import com.talenthive.model.DisputeReport;
import com.talenthive.service.AdminService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final AdminService adminService;

    public AdminController(AdminService adminService) {
        this.adminService = adminService;
    }

    @GetMapping("/metrics")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<AdminMetricsResponse>> getMetrics() {
        AdminMetricsResponse metrics = adminService.getPlatformMetrics();
        return ResponseEntity.ok(ApiResponse.success("Platform metrics retrieved successfully", metrics));
    }

    @GetMapping("/companies")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<List<CompanyProfileResponse>>> getCompanies(
            @RequestParam(required = false) String status) {
        List<CompanyProfileResponse> list = adminService.getCompanies(status);
        return ResponseEntity.ok(ApiResponse.success("Companies retrieved successfully", list));
    }

    @PutMapping("/companies/{id}/verification")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<CompanyProfileResponse>> updateCompanyVerification(
            Authentication authentication,
            @PathVariable Long id,
            @Valid @RequestBody CompanyVerificationRequest request) {
        CompanyProfileResponse response = adminService.updateCompanyVerification(id, authentication.getName(), request);
        return ResponseEntity.ok(ApiResponse.success("Company verification updated successfully", response));
    }

    @GetMapping("/jobs")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<List<WorkforceRequirementResponse>>> getJobs(
            @RequestParam(required = false) String status) {
        List<WorkforceRequirementResponse> list = adminService.getJobs(status);
        return ResponseEntity.ok(ApiResponse.success("Jobs retrieved successfully", list));
    }

    @PutMapping("/jobs/{id}/moderation")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<WorkforceRequirementResponse>> moderateJob(
            Authentication authentication,
            @PathVariable Long id,
            @Valid @RequestBody JobModerationRequest request) {
        WorkforceRequirementResponse response = adminService.moderateJob(id, authentication.getName(), request);
        return ResponseEntity.ok(ApiResponse.success("Job moderated successfully", response));
    }

    @PostMapping("/jobs/{id}/create-talenthive-requirement")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<WorkforceRequirementResponse>> createTalentHiveRequirement(
            Authentication authentication,
            @PathVariable Long id) {
        WorkforceRequirementResponse response = adminService.createTalentHiveRequirementFromEmployerRequest(id, authentication.getName());
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("TalentHive requirement created successfully and published to candidates", response));
    }

    @GetMapping("/users")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<List<UserSummaryResponse>>> getUsers(
            @RequestParam(required = false) String role,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String query) {
        List<UserSummaryResponse> list = adminService.getUsers(role, status, query);
        return ResponseEntity.ok(ApiResponse.success("Users retrieved successfully", list));
    }

    @PutMapping("/users/{id}/status")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<UserSummaryResponse>> updateUserStatus(
            Authentication authentication,
            @PathVariable Long id,
            @Valid @RequestBody UserStatusUpdateRequest request) {
        UserSummaryResponse response = adminService.updateUserStatus(id, authentication.getName(), request);
        return ResponseEntity.ok(ApiResponse.success("User status updated successfully", response));
    }

    @GetMapping("/disputes")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<List<DisputeReport>>> getDisputes(
            @RequestParam(required = false) String status) {
        List<DisputeReport> list = adminService.getDisputes(status);
        return ResponseEntity.ok(ApiResponse.success("Disputes retrieved successfully", list));
    }

    @PostMapping("/disputes")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<ApiResponse<DisputeReport>> fileDispute(
            Authentication authentication,
            @Valid @RequestBody DisputeReportRequest request) {
        DisputeReport report = adminService.fileDispute(authentication.getName(), request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Dispute report filed successfully", report));
    }

    @PutMapping("/disputes/{id}/resolve")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<DisputeReport>> resolveDispute(
            Authentication authentication,
            @PathVariable Long id,
            @Valid @RequestBody DisputeResolutionRequest request) {
        DisputeReport report = adminService.resolveDispute(id, authentication.getName(), request);
        return ResponseEntity.ok(ApiResponse.success("Dispute resolved successfully", report));
    }

    @GetMapping("/audit-logs")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<List<AuditLog>>> getAuditLogs() {
        List<AuditLog> list = adminService.getAuditLogs();
        return ResponseEntity.ok(ApiResponse.success("Audit logs retrieved successfully", list));
    }
}

