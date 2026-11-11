package com.talenthive.service.impl;

import com.talenthive.dto.request.ApplicationStatusUpdateRequest;
import com.talenthive.dto.request.CandidateInterviewResponseRequest;
import com.talenthive.dto.request.JobApplicationRequest;
import com.talenthive.dto.request.OfferExtendRequest;
import com.talenthive.dto.request.OfferResponseRequest;
import com.talenthive.dto.request.ScheduleInterviewRequest;
import com.talenthive.dto.response.JobApplicationResponse;
import com.talenthive.exception.ResourceNotFoundException;
import com.talenthive.model.*;
import com.talenthive.repository.CandidateProfileRepository;
import com.talenthive.repository.CandidateResumeRepository;
import com.talenthive.repository.JobApplicationRepository;
import com.talenthive.repository.UserRepository;
import com.talenthive.repository.WorkforceRequirementRepository;
import com.talenthive.service.JobApplicationService;
import com.talenthive.service.NotificationService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;
import java.util.stream.Collectors;

@Service
@Transactional
public class JobApplicationServiceImpl implements JobApplicationService {

    private static final Logger log = LoggerFactory.getLogger(JobApplicationServiceImpl.class);

    private final JobApplicationRepository applicationRepository;
    private final UserRepository userRepository;
    private final WorkforceRequirementRepository requirementRepository;
    private final CandidateProfileRepository candidateProfileRepository;
    private final CandidateResumeRepository resumeRepository;
    private final NotificationService notificationService;

    public JobApplicationServiceImpl(JobApplicationRepository applicationRepository,
                                     UserRepository userRepository,
                                     WorkforceRequirementRepository requirementRepository,
                                     CandidateProfileRepository candidateProfileRepository,
                                     CandidateResumeRepository resumeRepository,
                                     NotificationService notificationService) {
        this.applicationRepository = applicationRepository;
        this.userRepository = userRepository;
        this.requirementRepository = requirementRepository;
        this.candidateProfileRepository = candidateProfileRepository;
        this.resumeRepository = resumeRepository;
        this.notificationService = notificationService;
    }

    @Override
    public JobApplicationResponse applyForJob(String candidateEmail, JobApplicationRequest request) {
        User candidate = userRepository.findByEmailIgnoreCase(candidateEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + candidateEmail));

        WorkforceRequirement job = requirementRepository.findById(request.getJobId())
                .orElseThrow(() -> new ResourceNotFoundException("Job opening not found with ID: " + request.getJobId()));

        if (job.isDeleted() || job.getStatus() != RequirementStatus.POSTED) {
            throw new IllegalStateException("This job opening is no longer accepting applications");
        }

        if (applicationRepository.existsByCandidateAndJob(candidate, job)) {
            throw new IllegalStateException("You have already submitted an application for this position");
        }

        // Snapshot from profile if available
        CandidateProfile profile = candidateProfileRepository.findByCandidate(candidate).orElse(null);

        JobApplication app = new JobApplication(candidate, job);
        app.setCoverNote(request.getCoverNote());

        // Snapshot Candidate Info
        String fullName = request.getFullName();
        if (fullName == null || fullName.isBlank()) {
            fullName = (candidate.getFirstName() + " " + candidate.getLastName()).trim();
        }
        app.setCandidateFullName(fullName);

        String email = request.getEmail();
        app.setCandidateEmail((email != null && !email.isBlank()) ? email : candidate.getEmail());

        String phone = request.getPhone();
        if ((phone == null || phone.isBlank()) && profile != null) {
            phone = profile.getPhone();
        }
        if ((phone == null || phone.isBlank())) {
            phone = candidate.getPhone();
        }
        app.setCandidatePhone(phone);

        String headline = request.getHeadline();
        if ((headline == null || headline.isBlank()) && profile != null) {
            headline = profile.getHeadline();
        }
        app.setCandidateHeadline(headline);

        // Resume & Experience
        String resolvedResumeFileName = request.getResumeFileName();
        if ((resolvedResumeFileName == null || resolvedResumeFileName.isBlank()) && profile != null) {
            resolvedResumeFileName = profile.getResumeFileName();
        }
        final String finalResumeFileName = (resolvedResumeFileName != null && !resolvedResumeFileName.isBlank())
                ? resolvedResumeFileName
                : "Resume.pdf";

        String resumeUrl = request.getResumeUrl();

        // Auto-resolve resumeUrl from candidate's uploaded resumes if not explicitly provided
        if (resumeUrl == null || resumeUrl.isBlank()) {
            List<CandidateResume> candidateResumes = resumeRepository.findByCandidateOrderByUploadedAtDesc(candidate);
            CandidateResume matched = candidateResumes.stream()
                    .filter(r -> finalResumeFileName.equalsIgnoreCase(r.getFileName()) || finalResumeFileName.equalsIgnoreCase(r.getTitle()))
                    .findFirst()
                    .orElse(null);
            if (matched != null) {
                resumeUrl = "/api/candidate/resumes/download/" + matched.getId();
            }
            if ((resumeUrl == null || resumeUrl.isBlank()) && profile != null) {
                resumeUrl = profile.getResumeUrl();
            }
        }

        app.setResumeUrl(resumeUrl);
        app.setResumeFileName(finalResumeFileName);

        Integer exp = request.getYearsOfExperience();
        if (exp == null && profile != null) {
            exp = profile.getYearsOfExperience();
        }
        app.setYearsOfExperience(exp);

        Long salary = request.getExpectedSalary();
        if (salary == null && profile != null) {
            salary = profile.getExpectedSalary();
        }
        app.setExpectedSalary(salary);

        String currency = request.getExpectedSalaryCurrency();
        if ((currency == null || currency.isBlank()) && profile != null) {
            currency = profile.getExpectedSalaryCurrency();
        }
        app.setExpectedSalaryCurrency(currency != null ? currency : "INR");

        String notice = request.getNoticePeriod();
        if ((notice == null || notice.isBlank()) && profile != null) {
            notice = profile.getNoticePeriod();
        }
        app.setNoticePeriod(notice);

        app.setStatus(ApplicationStatus.APPLIED);

        JobApplication saved = applicationRepository.save(app);
        log.info("Job application #{} created by candidate: {} for job: {}", saved.getId(), candidateEmail, job.getTitle());

        if (job.getCompanyProfile() != null && job.getCompanyProfile().getEmployer() != null) {
            try {
                notificationService.createNotification(
                        job.getCompanyProfile().getEmployer(),
                        "New Applicant: " + candidate.getFullName(),
                        candidate.getFullName() + " applied for " + job.getTitle() + ".",
                        "APPLICATION_RECEIVED",
                        saved.getId(),
                        "APPLICATION"
                );
            } catch (Exception e) {
                log.warn("Failed to send notification for application #{}: {}", saved.getId(), e.getMessage());
            }
        }

        return JobApplicationResponse.fromEntity(saved, false);
    }

    @Override
    @Transactional(readOnly = true)
    public List<JobApplicationResponse> getCandidateApplications(String candidateEmail, ApplicationStatus optionalStatus) {
        User candidate = userRepository.findByEmailIgnoreCase(candidateEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + candidateEmail));

        List<JobApplication> apps;
        if (optionalStatus != null) {
            apps = applicationRepository.findByCandidateAndStatusOrderByAppliedAtDesc(candidate, optionalStatus);
        } else {
            apps = applicationRepository.findByCandidateOrderByAppliedAtDesc(candidate);
        }

        return apps.stream()
                .map(a -> JobApplicationResponse.fromEntity(a, false))
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public JobApplicationResponse getApplicationById(Long applicationId, String userEmail) {
        JobApplication app = applicationRepository.findById(applicationId)
                .orElseThrow(() -> new ResourceNotFoundException("Application not found with ID: " + applicationId));

        User currentUser = userRepository.findByEmailIgnoreCase(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + userEmail));

        boolean isCandidate = app.getCandidate().getId().equals(currentUser.getId());
        boolean isEmployer = app.getJob().getCompanyProfile() != null &&
                             app.getJob().getCompanyProfile().getEmployer() != null &&
                             app.getJob().getCompanyProfile().getEmployer().getId().equals(currentUser.getId());
        boolean isAdmin = currentUser.getRole() == Role.ADMIN;

        if (!isCandidate && !isEmployer && !isAdmin) {
            throw new AccessDeniedException("You do not have permission to view this application");
        }

        return JobApplicationResponse.fromEntity(app, isEmployer || isAdmin);
    }

    @Override
    public JobApplicationResponse withdrawApplication(Long applicationId, String candidateEmail) {
        JobApplication app = applicationRepository.findById(applicationId)
                .orElseThrow(() -> new ResourceNotFoundException("Application not found with ID: " + applicationId));

        User candidate = userRepository.findByEmailIgnoreCase(candidateEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + candidateEmail));

        if (!app.getCandidate().getId().equals(candidate.getId())) {
            throw new AccessDeniedException("You can only withdraw your own applications");
        }

        if (app.getStatus() == ApplicationStatus.WITHDRAWN) {
            throw new IllegalStateException("Application is already withdrawn");
        }

        app.setStatus(ApplicationStatus.WITHDRAWN);
        JobApplication updated = applicationRepository.save(app);
        log.info("Application #{} withdrawn by candidate: {}", applicationId, candidateEmail);

        return JobApplicationResponse.fromEntity(updated, false);
    }

    @Override
    public JobApplicationResponse respondToInterview(Long applicationId, String candidateEmail, CandidateInterviewResponseRequest request) {
        JobApplication app = applicationRepository.findById(applicationId)
                .orElseThrow(() -> new ResourceNotFoundException("Application not found with ID: " + applicationId));

        User candidate = userRepository.findByEmailIgnoreCase(candidateEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + candidateEmail));

        if (!app.getCandidate().getId().equals(candidate.getId())) {
            throw new AccessDeniedException("You can only respond to interview requests for your own applications");
        }

        if (app.getInterviewScheduledAt() == null) {
            throw new IllegalStateException("No interview has been requested for this application yet");
        }

        app.setCandidateInterviewStatus(request.getStatus());
        if (request.getResponseNote() != null) {
            app.setCandidateResponseNote(request.getResponseNote().trim());
        }

        JobApplication updated = applicationRepository.save(app);
        log.info("Candidate {} responded {} to interview for application #{}", candidateEmail, request.getStatus(), applicationId);

        if (app.getJob().getCompanyProfile() != null && app.getJob().getCompanyProfile().getEmployer() != null) {
            try {
                notificationService.createNotification(
                        app.getJob().getCompanyProfile().getEmployer(),
                        "Interview " + request.getStatus() + ": " + candidate.getFullName(),
                        candidate.getFullName() + " has " + request.getStatus().name().toLowerCase() + " the interview for " + app.getJob().getTitle() + ".",
                        "INTERVIEW_RESPONSE",
                        app.getId(),
                        "APPLICATION"
                );
            } catch (Exception e) {
                log.warn("Failed to send interview response notification: {}", e.getMessage());
            }
        }

        return JobApplicationResponse.fromEntity(updated, false);
    }

    @Override
    @Transactional(readOnly = true)
    public List<JobApplicationResponse> getEmployerApplications(String employerEmail, Long optionalJobId, ApplicationStatus optionalStatus) {
        User employer = userRepository.findByEmailIgnoreCase(employerEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + employerEmail));

        List<JobApplication> apps;
        if (optionalJobId != null) {
            // Verify job belongs to employer
            WorkforceRequirement job = requirementRepository.findById(optionalJobId)
                    .orElseThrow(() -> new ResourceNotFoundException("Job not found with ID: " + optionalJobId));

            if (job.getCompanyProfile() == null ||
                !job.getCompanyProfile().getEmployer().getId().equals(employer.getId())) {
                if (employer.getRole() != Role.ADMIN) {
                    throw new AccessDeniedException("You do not have permission to view applicants for this job");
                }
            }

            if (optionalStatus != null) {
                apps = applicationRepository.findByJobIdAndStatusOrderByAppliedAtDesc(optionalJobId, optionalStatus);
            } else {
                apps = applicationRepository.findByJobIdOrderByAppliedAtDesc(optionalJobId);
            }
        } else {
            if (optionalStatus != null) {
                apps = applicationRepository.findByEmployerAndStatus(employer, optionalStatus);
            } else {
                apps = applicationRepository.findByEmployer(employer);
            }
        }

        return apps.stream()
                .map(a -> JobApplicationResponse.fromEntity(a, true))
                .collect(Collectors.toList());
    }

    @Override
    public JobApplicationResponse updateApplicationStatus(Long applicationId, String employerEmail, ApplicationStatusUpdateRequest request) {
        JobApplication app = applicationRepository.findById(applicationId)
                .orElseThrow(() -> new ResourceNotFoundException("Application not found with ID: " + applicationId));

        User employer = userRepository.findByEmailIgnoreCase(employerEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + employerEmail));

        boolean isEmployer = app.getJob().getCompanyProfile() != null &&
                             app.getJob().getCompanyProfile().getEmployer() != null &&
                             app.getJob().getCompanyProfile().getEmployer().getId().equals(employer.getId());

        if (!isEmployer && employer.getRole() != Role.ADMIN) {
            throw new AccessDeniedException("You do not have permission to manage this application");
        }

        app.setStatus(request.getStatus());
        if (request.getEmployerFeedback() != null) {
            app.setEmployerFeedback(request.getEmployerFeedback().trim());
        }
        if (request.getInternalNotes() != null) {
            app.setInternalNotes(request.getInternalNotes().trim());
        }

        JobApplication updated = applicationRepository.save(app);
        log.info("Application #{} status updated to {} by employer: {}", applicationId, request.getStatus(), employerEmail);

        try {
            String companyName = app.getJob().getCompanyProfile() != null ? app.getJob().getCompanyProfile().getCompanyName() : "Employer";
            String readableStatus = request.getStatus().name().replace('_', ' ');
            notificationService.createNotification(
                    app.getCandidate(),
                    "Application Update: " + readableStatus,
                    companyName + " updated your application for " + app.getJob().getTitle() + " to " + readableStatus + ".",
                    "APPLICATION_STATUS",
                    app.getId(),
                    "APPLICATION"
            );
        } catch (Exception e) {
            log.warn("Failed to notify candidate on status update: {}", e.getMessage());
        }

        return JobApplicationResponse.fromEntity(updated, true);
    }

    @Override
    public JobApplicationResponse scheduleInterview(Long applicationId, String employerEmail, ScheduleInterviewRequest request) {
        JobApplication app = applicationRepository.findById(applicationId)
                .orElseThrow(() -> new ResourceNotFoundException("Application not found with ID: " + applicationId));

        User employer = userRepository.findByEmailIgnoreCase(employerEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + employerEmail));

        boolean isEmployer = app.getJob().getCompanyProfile() != null &&
                             app.getJob().getCompanyProfile().getEmployer() != null &&
                             app.getJob().getCompanyProfile().getEmployer().getId().equals(employer.getId());

        if (!isEmployer && employer.getRole() != Role.ADMIN) {
            throw new AccessDeniedException("You do not have permission to schedule interviews for this application");
        }

        app.setStatus(ApplicationStatus.INTERVIEW_SCHEDULED);
        app.setInterviewScheduledAt(request.getInterviewScheduledAt());
        app.setInterviewType(request.getInterviewType());
        app.setMeetingLink(request.getMeetingLink());
        app.setInterviewerName(request.getInterviewerName());
        app.setInterviewNotes(request.getInterviewNotes());
        app.setCandidateInterviewStatus(CandidateInterviewStatus.PENDING);

        JobApplication updated = applicationRepository.save(app);
        log.info("Interview scheduled for application #{} at {} by employer: {}", applicationId, request.getInterviewScheduledAt(), employerEmail);

        try {
            String companyName = app.getJob().getCompanyProfile() != null ? app.getJob().getCompanyProfile().getCompanyName() : "Employer";
            notificationService.createNotification(
                    app.getCandidate(),
                    "Interview Scheduled!",
                    companyName + " invited you to a " + (request.getInterviewType() != null ? request.getInterviewType().name().replace('_', ' ') : "round") + " for " + app.getJob().getTitle() + ". Please confirm your availability.",
                    "INTERVIEW_REQUEST",
                    app.getId(),
                    "APPLICATION"
            );
        } catch (Exception e) {
            log.warn("Failed to notify candidate on interview schedule: {}", e.getMessage());
        }

        return JobApplicationResponse.fromEntity(updated, true);
    }

    @Override
    public JobApplicationResponse extendOffer(Long applicationId, String employerEmail, OfferExtendRequest request) {
        JobApplication app = applicationRepository.findById(applicationId)
                .orElseThrow(() -> new ResourceNotFoundException("Application not found with ID: " + applicationId));

        User employer = userRepository.findByEmailIgnoreCase(employerEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + employerEmail));

        boolean isEmployer = app.getJob().getCompanyProfile() != null &&
                             app.getJob().getCompanyProfile().getEmployer() != null &&
                             app.getJob().getCompanyProfile().getEmployer().getId().equals(employer.getId());

        if (!isEmployer && employer.getRole() != Role.ADMIN) {
            throw new AccessDeniedException("You do not have permission to extend offers for this application");
        }

        app.setStatus(ApplicationStatus.OFFERED);
        app.setOfferSalary(request.getOfferSalary());
        app.setOfferCurrency(request.getOfferCurrency() != null ? request.getOfferCurrency() : "INR");
        app.setOfferJoiningDate(request.getOfferJoiningDate());
        app.setOfferLetterUrl(request.getOfferLetterUrl());
        app.setOfferNotes(request.getOfferNotes());
        app.setOfferExtendedAt(Instant.now());

        JobApplication updated = applicationRepository.save(app);
        log.info("Offer extended for application #{} by employer: {}", applicationId, employerEmail);

        try {
            String companyName = app.getJob().getCompanyProfile() != null ? app.getJob().getCompanyProfile().getCompanyName() : "Employer";
            notificationService.createNotification(
                    app.getCandidate(),
                    "Job Offer Received!",
                    companyName + " has extended a formal job offer for " + app.getJob().getTitle() + "! View offer details and respond.",
                    "OFFER_EXTENDED",
                    app.getId(),
                    "APPLICATION"
            );
        } catch (Exception e) {
            log.warn("Failed to notify candidate on offer extended: {}", e.getMessage());
        }

        return JobApplicationResponse.fromEntity(updated, true);
    }

    @Override
    public JobApplicationResponse respondToOffer(Long applicationId, String candidateEmail, OfferResponseRequest request) {
        JobApplication app = applicationRepository.findById(applicationId)
                .orElseThrow(() -> new ResourceNotFoundException("Application not found with ID: " + applicationId));

        User candidate = userRepository.findByEmailIgnoreCase(candidateEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + candidateEmail));

        if (!app.getCandidate().getId().equals(candidate.getId())) {
            throw new AccessDeniedException("You can only respond to offers for your own applications");
        }

        if (app.getStatus() != ApplicationStatus.OFFERED) {
            throw new IllegalStateException("Application is not in OFFERED stage");
        }

        boolean accepted = "ACCEPT".equalsIgnoreCase(request.getDecision());
        if (accepted) {
            app.setStatus(ApplicationStatus.OFFER_ACCEPTED);
            app.setOfferAcceptedAt(Instant.now());
        } else {
            app.setStatus(ApplicationStatus.OFFER_DECLINED);
            app.setOfferDeclinedAt(Instant.now());
            app.setOfferDeclineReason(request.getDeclineReason());
        }

        JobApplication updated = applicationRepository.save(app);
        log.info("Candidate {} responded {} to offer for application #{}", candidateEmail, app.getStatus(), applicationId);

        if (app.getJob().getCompanyProfile() != null && app.getJob().getCompanyProfile().getEmployer() != null) {
            try {
                notificationService.createNotification(
                        app.getJob().getCompanyProfile().getEmployer(),
                        "Offer " + (accepted ? "Accepted!" : "Declined"),
                        candidate.getFullName() + " has " + (accepted ? "accepted" : "declined") + " the job offer for " + app.getJob().getTitle() + ".",
                        "OFFER_RESPONSE",
                        app.getId(),
                        "APPLICATION"
                );
            } catch (Exception e) {
                log.warn("Failed to notify employer on offer response: {}", e.getMessage());
            }
        }

        return JobApplicationResponse.fromEntity(updated, false);
    }
}

