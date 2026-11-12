package com.talenthive.service;

import com.talenthive.dto.request.*;
import com.talenthive.dto.response.AdminMetricsResponse;
import com.talenthive.dto.response.CompanyProfileResponse;
import com.talenthive.dto.response.UserSummaryResponse;
import com.talenthive.dto.response.WorkforceRequirementResponse;
import com.talenthive.model.AuditLog;
import com.talenthive.model.DisputeReport;

import java.util.List;

public interface AdminService {

    AdminMetricsResponse getPlatformMetrics();

    List<CompanyProfileResponse> getCompanies(String verificationStatus);

    CompanyProfileResponse updateCompanyVerification(Long companyId, String adminEmail, CompanyVerificationRequest request);

    List<WorkforceRequirementResponse> getJobs(String moderationStatus);

    WorkforceRequirementResponse moderateJob(Long jobId, String adminEmail, JobModerationRequest request);

    WorkforceRequirementResponse createTalentHiveRequirementFromEmployerRequest(Long sourceJobId, String adminEmail);

    List<UserSummaryResponse> getUsers(String role, String status, String query);

    UserSummaryResponse updateUserStatus(Long userId, String adminEmail, UserStatusUpdateRequest request);

    List<DisputeReport> getDisputes(String status);

    DisputeReport fileDispute(String reporterEmail, DisputeReportRequest request);

    DisputeReport resolveDispute(Long disputeId, String adminEmail, DisputeResolutionRequest request);

    List<AuditLog> getAuditLogs();
}

