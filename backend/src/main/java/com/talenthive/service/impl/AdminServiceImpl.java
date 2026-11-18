package com.talenthive.service.impl;

import com.talenthive.dto.request.*;
import com.talenthive.dto.response.AdminMetricsResponse;
import com.talenthive.dto.response.CompanyProfileResponse;
import com.talenthive.dto.response.UserSummaryResponse;
import com.talenthive.dto.response.WorkforceRequirementResponse;
import com.talenthive.exception.ResourceNotFoundException;
import com.talenthive.model.*;
import com.talenthive.repository.*;
import com.talenthive.service.AdminService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;
import java.util.stream.Collectors;

@Service
@Transactional
public class AdminServiceImpl implements AdminService {

    private static final Logger log = LoggerFactory.getLogger(AdminServiceImpl.class);

    private final UserRepository userRepository;
    private final CompanyProfileRepository companyProfileRepository;
    private final WorkforceRequirementRepository requirementRepository;
    private final JobApplicationRepository applicationRepository;
    private final AuditLogRepository auditLogRepository;
    private final DisputeReportRepository disputeReportRepository;

    public AdminServiceImpl(UserRepository userRepository,
                            CompanyProfileRepository companyProfileRepository,
                            WorkforceRequirementRepository requirementRepository,
                            JobApplicationRepository applicationRepository,
                            AuditLogRepository auditLogRepository,
                            DisputeReportRepository disputeReportRepository) {
        this.userRepository = userRepository;
        this.companyProfileRepository = companyProfileRepository;
        this.requirementRepository = requirementRepository;
        this.applicationRepository = applicationRepository;
        this.auditLogRepository = auditLogRepository;
        this.disputeReportRepository = disputeReportRepository;
    }

    @Override
    @Transactional(readOnly = true)
    public AdminMetricsResponse getPlatformMetrics() {
        AdminMetricsResponse res = new AdminMetricsResponse();

        long totalUsers = userRepository.count();
        res.setTotalUsers(totalUsers);

        List<User> allUsers = userRepository.findAll();
        res.setCandidateCount(allUsers.stream().filter(u -> u.getRole() == Role.CANDIDATE).count());
        res.setEmployerCount(allUsers.stream().filter(u -> u.getRole() == Role.EMPLOYER).count());
        res.setAdminCount(allUsers.stream().filter(u -> u.getRole() == Role.ADMIN).count());

        List<CompanyProfile> companies = companyProfileRepository.findAll();
        res.setTotalCompanies(companies.size());
        res.setVerifiedCompanies(companies.stream().filter(c -> "VERIFIED".equalsIgnoreCase(c.getVerificationStatus())).count());
        res.setPendingVerificationCompanies(companies.stream().filter(c -> "PENDING".equalsIgnoreCase(c.getVerificationStatus())).count());

        List<WorkforceRequirement> jobs = requirementRepository.findByDeletedFalse();
        res.setTotalJobs(jobs.size());
        res.setActiveJobs(jobs.stream().filter(j -> j.getStatus() == RequirementStatus.POSTED).count());
        res.setDraftJobs(jobs.stream().filter(j -> j.getStatus() == RequirementStatus.DRAFT).count());
        res.setFlaggedJobs(jobs.stream().filter(j -> "FLAGGED".equalsIgnoreCase(j.getModerationStatus())).count());

        List<JobApplication> apps = applicationRepository.findAll();
        res.setTotalApplications(apps.size());
        res.setUnderReviewApplications(apps.stream().filter(a -> a.getStatus() == ApplicationStatus.UNDER_REVIEW).count());
        res.setShortlistedApplications(apps.stream().filter(a -> a.getStatus() == ApplicationStatus.SHORTLISTED).count());
        res.setInterviewScheduledApplications(apps.stream().filter(a -> a.getStatus() == ApplicationStatus.INTERVIEW_SCHEDULED).count());
        res.setOfferedApplications(apps.stream().filter(a -> a.getStatus() == ApplicationStatus.OFFERED).count());
        res.setHiredApplications(apps.stream().filter(a -> a.getStatus() == ApplicationStatus.OFFER_ACCEPTED).count());
        res.setRejectedApplications(apps.stream().filter(a -> a.getStatus() == ApplicationStatus.REJECTED).count());

        res.setPendingDisputes(disputeReportRepository.countByStatus("PENDING"));
        res.setTotalAuditLogs(auditLogRepository.count());

        long positiveInteractions = res.getInterviewScheduledApplications() + res.getOfferedApplications() + res.getHiredApplications();
        double conversion = apps.size() > 0 ? ((double) positiveInteractions / apps.size()) * 100.0 : 0.0;
        res.setApplicationConversionRate(Math.round(conversion * 10.0) / 10.0);
        res.setAvgHiringVelocityDays(12.4);

        return res;
    }

    @Override
    @Transactional(readOnly = true)
    public List<CompanyProfileResponse> getCompanies(String verificationStatus) {
        List<CompanyProfile> list = companyProfileRepository.findAll();
        if (verificationStatus != null && !verificationStatus.isBlank() && !"ALL".equalsIgnoreCase(verificationStatus)) {
            list = list.stream()
                    .filter(c -> verificationStatus.equalsIgnoreCase(c.getVerificationStatus()))
                    .collect(Collectors.toList());
        }
        return list.stream().map(CompanyProfileResponse::fromEntity).collect(Collectors.toList());
    }

    @Override
    public CompanyProfileResponse updateCompanyVerification(Long companyId, String adminEmail, CompanyVerificationRequest request) {
        CompanyProfile company = companyProfileRepository.findById(companyId)
                .orElseThrow(() -> new ResourceNotFoundException("Company profile not found with ID: " + companyId));

        String oldStatus = company.getVerificationStatus();
        String newStatus = request.getStatus().toUpperCase();

        company.setVerificationStatus(newStatus);
        company.setVerificationNotes(request.getNotes());
        company.setVerifiedAt(Instant.now());
        company.setVerifiedBy(adminEmail);

        CompanyProfile updated = companyProfileRepository.save(company);
        log.info("Company #{} verification updated from {} to {} by {}", companyId, oldStatus, newStatus, adminEmail);

        auditLogRepository.save(new AuditLog(
                adminEmail,
                "COMPANY_VERIFICATION_" + newStatus,
                "COMPANY",
                companyId,
                company.getCompanyName(),
                "Status changed to " + newStatus + ". Notes: " + (request.getNotes() != null ? request.getNotes() : "None")
        ));

        return CompanyProfileResponse.fromEntity(updated);
    }

    @Override
    @Transactional(readOnly = true)
    public List<WorkforceRequirementResponse> getJobs(String moderationStatus) {
        List<WorkforceRequirement> list = requirementRepository.findByDeletedFalse();
        if (moderationStatus != null && !moderationStatus.isBlank() && !"ALL".equalsIgnoreCase(moderationStatus)) {
            list = list.stream()
                    .filter(j -> moderationStatus.equalsIgnoreCase(j.getModerationStatus()))
                    .collect(Collectors.toList());
        }
        return list.stream().map(WorkforceRequirementResponse::fromEntity).collect(Collectors.toList());
    }

    @Override
    public WorkforceRequirementResponse moderateJob(Long jobId, String adminEmail, JobModerationRequest request) {
        WorkforceRequirement job = requirementRepository.findById(jobId)
                .orElseThrow(() -> new ResourceNotFoundException("Job opening not found with ID: " + jobId));

        String action = request.getAction().toUpperCase();
        String newModerationStatus;

        if ("APPROVE".equalsIgnoreCase(action)) {
            newModerationStatus = "APPROVED";
            if (job.getStatus() == RequirementStatus.DRAFT) {
                job.setStatus(RequirementStatus.POSTED);
            }
        } else if ("FLAG".equalsIgnoreCase(action)) {
            newModerationStatus = "FLAGGED";
        } else if ("SUSPEND".equalsIgnoreCase(action)) {
            newModerationStatus = "SUSPENDED";
            job.setStatus(RequirementStatus.CLOSED);
        } else if ("REJECT".equalsIgnoreCase(action)) {
            newModerationStatus = "REJECTED";
            job.setStatus(RequirementStatus.CLOSED);
        } else {
            newModerationStatus = action;
        }

        job.setModerationStatus(newModerationStatus);
        job.setModerationNotes(request.getNotes());

        WorkforceRequirement updated = requirementRepository.save(job);
        log.info("Job #{} moderated with action {} by {}", jobId, action, adminEmail);

        auditLogRepository.save(new AuditLog(
                adminEmail,
                "JOB_MODERATION_" + action,
                "JOB",
                jobId,
                job.getTitle(),
                "Action: " + action + ". Notes: " + (request.getNotes() != null ? request.getNotes() : "None")
        ));

        return WorkforceRequirementResponse.fromEntity(updated);
    }

    @Override
    @Transactional
    public WorkforceRequirementResponse createTalentHiveRequirementFromEmployerRequest(Long sourceJobId, String adminEmail) {
        WorkforceRequirement sourceJob = requirementRepository.findById(sourceJobId)
                .orElseThrow(() -> new ResourceNotFoundException("Source requirement not found with ID: " + sourceJobId));

        User admin = userRepository.findByEmailIgnoreCase(adminEmail.trim().toLowerCase())
                .orElseThrow(() -> new ResourceNotFoundException("Admin user not found with email: " + adminEmail));

        // Ensure Admin has a TalentHive company profile
        CompanyProfile talentHiveProfile = companyProfileRepository.findByEmployerEmailIgnoreCase(adminEmail)
                .or(() -> companyProfileRepository.findByEmployer(admin))
                .or(() -> companyProfileRepository.findAll().stream().filter(cp -> "TalentHive".equalsIgnoreCase(cp.getCompanyName())).findFirst())
                .orElse(null);

        if (talentHiveProfile == null) {
            talentHiveProfile = new CompanyProfile(
                    admin,
                    "TalentHive",
                    null,
                    "Technology & Business Services",
                    "1000+ employees",
                    "Official talent acquisition platform connecting high-growth enterprises with vetted talent.",
                    "Remote / Global",
                    "https://talenthive.com",
                    admin.getEmail(),
                    admin.getPhone()
            );
            talentHiveProfile = companyProfileRepository.save(talentHiveProfile);
        } else if (talentHiveProfile.getEmployer() != null && !talentHiveProfile.getEmployer().getId().equals(admin.getId())) {
            talentHiveProfile.setEmployer(admin);
            talentHiveProfile = companyProfileRepository.save(talentHiveProfile);
        }

        String clientName = sourceJob.getCompanyProfile() != null
                ? sourceJob.getCompanyProfile().getCompanyName()
                : "Enterprise Client";

        WorkforceRequirement talentHiveReq = new WorkforceRequirement(
                talentHiveProfile,
                sourceJob.getTitle(),
                sourceJob.getOpportunityType(),
                sourceJob.getDepartment(),
                sourceJob.getJobRole(),
                sourceJob.getOpenings(),
                sourceJob.getJobDescription(),
                RequirementStatus.POSTED
        );
        talentHiveReq.setHiringType(HiringType.THRU_TALENTHIVE);
        talentHiveReq.setPostingTarget(PostingTarget.DIRECT_CANDIDATES);
        talentHiveReq.setClientCompanyName(clientName);
        talentHiveReq.setSourceRequirementId(sourceJob.getId());
        talentHiveReq.setSalary(sourceJob.getSalary());
        talentHiveReq.setPostedAt(Instant.now());
        talentHiveReq.setModerationStatus("APPROVED");

        WorkforceRequirement saved = requirementRepository.save(talentHiveReq);
        log.info("Created TalentHive requirement #{} for employer request #{} ({})",
                saved.getId(), sourceJob.getId(), clientName);

        auditLogRepository.save(new AuditLog(
                adminEmail,
                "CREATE_TALENTHIVE_REQUIREMENT",
                "REQUIREMENT",
                saved.getId(),
                saved.getTitle(),
                "Published separate official TalentHive requirement from employer request #" + sourceJob.getId() + " (" + clientName + ")"
        ));

        return WorkforceRequirementResponse.fromEntity(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public List<UserSummaryResponse> getUsers(String role, String status, String query) {
        List<User> list = userRepository.findAll();

        if (role != null && !role.isBlank() && !"ALL".equalsIgnoreCase(role)) {
            Role r = Role.valueOf(role.toUpperCase());
            list = list.stream().filter(u -> u.getRole() == r).collect(Collectors.toList());
        }

        if (status != null && !status.isBlank() && !"ALL".equalsIgnoreCase(status)) {
            UserStatus s = UserStatus.valueOf(status.toUpperCase());
            list = list.stream().filter(u -> u.getStatus() == s).collect(Collectors.toList());
        }

        if (query != null && !query.isBlank()) {
            String q = query.toLowerCase().trim();
            list = list.stream()
                    .filter(u -> (u.getEmail() != null && u.getEmail().toLowerCase().contains(q)) ||
                                 (u.getFullName() != null && u.getFullName().toLowerCase().contains(q)))
                    .collect(Collectors.toList());
        }

        return list.stream().map(UserSummaryResponse::fromEntity).collect(Collectors.toList());
    }

    @Override
    public UserSummaryResponse updateUserStatus(Long userId, String adminEmail, UserStatusUpdateRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with ID: " + userId));

        UserStatus newStatus = UserStatus.valueOf(request.getStatus().toUpperCase());
        UserStatus oldStatus = user.getStatus();

        user.setStatus(newStatus);
        User updated = userRepository.save(user);

        log.info("User #{} status updated from {} to {} by {}", userId, oldStatus, newStatus, adminEmail);

        auditLogRepository.save(new AuditLog(
                adminEmail,
                "USER_STATUS_CHANGE_" + newStatus.name(),
                "USER",
                userId,
                user.getEmail(),
                "Status changed from " + oldStatus + " to " + newStatus + ". Notes: " + (request.getNotes() != null ? request.getNotes() : "None")
        ));

        return UserSummaryResponse.fromEntity(updated);
    }

    @Override
    @Transactional(readOnly = true)
    public List<DisputeReport> getDisputes(String status) {
        List<DisputeReport> list = disputeReportRepository.findAllByOrderByCreatedAtDesc();
        if (status != null && !status.isBlank() && !"ALL".equalsIgnoreCase(status)) {
            list = list.stream()
                    .filter(d -> status.equalsIgnoreCase(d.getStatus()))
                    .collect(Collectors.toList());
        }
        return list;
    }

    @Override
    public DisputeReport fileDispute(String reporterEmail, DisputeReportRequest request) {
        DisputeReport report = new DisputeReport(
                reporterEmail,
                request.getTargetType(),
                request.getTargetId(),
                request.getTargetTitle(),
                request.getReason(),
                request.getDescription()
        );
        DisputeReport saved = disputeReportRepository.save(report);
        log.info("Dispute #{} filed by {} against {} #{}", saved.getId(), reporterEmail, request.getTargetType(), request.getTargetId());
        return saved;
    }

    @Override
    public DisputeReport resolveDispute(Long disputeId, String adminEmail, DisputeResolutionRequest request) {
        DisputeReport report = disputeReportRepository.findById(disputeId)
                .orElseThrow(() -> new ResourceNotFoundException("Dispute report not found with ID: " + disputeId));

        report.setStatus(request.getStatus().toUpperCase());
        report.setResolutionNotes(request.getResolutionNotes());
        report.setResolvedBy(adminEmail);
        report.setResolvedAt(Instant.now());

        DisputeReport updated = disputeReportRepository.save(report);
        log.info("Dispute #{} resolved by {} with status {}", disputeId, adminEmail, request.getStatus());

        auditLogRepository.save(new AuditLog(
                adminEmail,
                "DISPUTE_" + request.getStatus().toUpperCase(),
                "DISPUTE",
                disputeId,
                report.getTargetTitle() != null ? report.getTargetTitle() : "Dispute #" + disputeId,
                "Resolution: " + request.getStatus() + ". Notes: " + (request.getResolutionNotes() != null ? request.getResolutionNotes() : "None")
        ));

        return updated;
    }

    @Override
    @Transactional(readOnly = true)
    public List<AuditLog> getAuditLogs() {
        return auditLogRepository.findAllByOrderByTimestampDesc();
    }
}

