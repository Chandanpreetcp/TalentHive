package com.talenthive.dto.response;

import com.talenthive.model.ApplicationStatus;
import com.talenthive.model.CandidateInterviewStatus;
import com.talenthive.model.InterviewType;
import com.talenthive.model.JobApplication;

import java.time.Instant;

public class JobApplicationResponse {

    private Long id;
    private Long candidateId;
    private String candidateFullName;
    private String candidateEmail;
    private String candidatePhone;
    private String candidateHeadline;

    // Job Details
    private Long jobId;
    private String jobTitle;
    private String department;
    private String opportunityType;
    private String jobRole;
    private Integer openings;

    // Company Details
    private Long companyId;
    private String companyName;
    private String companyLogoUrl;
    private String companyLocation;

    // Application state
    private ApplicationStatus status;
    private String coverNote;
    private String resumeUrl;
    private String resumeFileName;
    private Integer yearsOfExperience;
    private Long expectedSalary;
    private String expectedSalaryCurrency;
    private String noticePeriod;
    private String employerFeedback;
    private String internalNotes;

    // Interview Details
    private Instant interviewScheduledAt;
    private InterviewType interviewType;
    private String meetingLink;
    private String interviewerName;
    private String interviewNotes;
    private CandidateInterviewStatus candidateInterviewStatus;
    private String candidateResponseNote;

    // Offer Details
    private Long offerSalary;
    private String offerCurrency;
    private String offerJoiningDate;
    private String offerLetterUrl;
    private String offerNotes;
    private Instant offerExtendedAt;
    private Instant offerAcceptedAt;
    private Instant offerDeclinedAt;
    private String offerDeclineReason;

    // Timestamps
    private Instant appliedAt;
    private Instant updatedAt;
    private Instant reviewedAt;
    private Instant statusChangedAt;

    public JobApplicationResponse() {
    }

    public static JobApplicationResponse fromEntity(JobApplication app, boolean includeInternalNotes) {
        JobApplicationResponse res = new JobApplicationResponse();
        res.setId(app.getId());

        if (app.getCandidate() != null) {
            res.setCandidateId(app.getCandidate().getId());
        }
        res.setCandidateFullName(app.getCandidateFullName());
        res.setCandidateEmail(app.getCandidateEmail());
        res.setCandidatePhone(app.getCandidatePhone());
        res.setCandidateHeadline(app.getCandidateHeadline());

        if (app.getJob() != null) {
            res.setJobId(app.getJob().getId());
            res.setJobTitle(app.getJob().getTitle());
            res.setDepartment(app.getJob().getDepartment());
            res.setOpportunityType(app.getJob().getOpportunityType());
            res.setJobRole(app.getJob().getJobRole());
            res.setOpenings(app.getJob().getOpenings());

            if (app.getJob().getCompanyProfile() != null) {
                res.setCompanyId(app.getJob().getCompanyProfile().getId());
                res.setCompanyName(app.getJob().getCompanyProfile().getCompanyName());
                res.setCompanyLogoUrl(app.getJob().getCompanyProfile().getLogoUrl());
                res.setCompanyLocation(app.getJob().getCompanyProfile().getOfficeLocation());
            }
        }

        res.setStatus(app.getStatus());
        res.setCoverNote(app.getCoverNote());
        res.setResumeUrl(app.getResumeUrl());
        res.setResumeFileName(app.getResumeFileName());
        res.setYearsOfExperience(app.getYearsOfExperience());
        res.setExpectedSalary(app.getExpectedSalary());
        res.setExpectedSalaryCurrency(app.getExpectedSalaryCurrency());
        res.setNoticePeriod(app.getNoticePeriod());
        res.setEmployerFeedback(app.getEmployerFeedback());

        if (includeInternalNotes) {
            res.setInternalNotes(app.getInternalNotes());
        }

        res.setInterviewScheduledAt(app.getInterviewScheduledAt());
        res.setInterviewType(app.getInterviewType());
        res.setMeetingLink(app.getMeetingLink());
        res.setInterviewerName(app.getInterviewerName());
        res.setInterviewNotes(app.getInterviewNotes());
        res.setCandidateInterviewStatus(app.getCandidateInterviewStatus());
        res.setCandidateResponseNote(app.getCandidateResponseNote());

        res.setOfferSalary(app.getOfferSalary());
        res.setOfferCurrency(app.getOfferCurrency());
        res.setOfferJoiningDate(app.getOfferJoiningDate());
        res.setOfferLetterUrl(app.getOfferLetterUrl());
        res.setOfferNotes(app.getOfferNotes());
        res.setOfferExtendedAt(app.getOfferExtendedAt());
        res.setOfferAcceptedAt(app.getOfferAcceptedAt());
        res.setOfferDeclinedAt(app.getOfferDeclinedAt());
        res.setOfferDeclineReason(app.getOfferDeclineReason());

        res.setAppliedAt(app.getAppliedAt());
        res.setUpdatedAt(app.getUpdatedAt());
        res.setReviewedAt(app.getReviewedAt());
        res.setStatusChangedAt(app.getStatusChangedAt());

        return res;
    }

    // Getters and Setters

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getCandidateId() {
        return candidateId;
    }

    public void setCandidateId(Long candidateId) {
        this.candidateId = candidateId;
    }

    public String getCandidateFullName() {
        return candidateFullName;
    }

    public void setCandidateFullName(String candidateFullName) {
        this.candidateFullName = candidateFullName;
    }

    public String getCandidateEmail() {
        return candidateEmail;
    }

    public void setCandidateEmail(String candidateEmail) {
        this.candidateEmail = candidateEmail;
    }

    public String getCandidatePhone() {
        return candidatePhone;
    }

    public void setCandidatePhone(String candidatePhone) {
        this.candidatePhone = candidatePhone;
    }

    public String getCandidateHeadline() {
        return candidateHeadline;
    }

    public void setCandidateHeadline(String candidateHeadline) {
        this.candidateHeadline = candidateHeadline;
    }

    public Long getJobId() {
        return jobId;
    }

    public void setJobId(Long jobId) {
        this.jobId = jobId;
    }

    public String getJobTitle() {
        return jobTitle;
    }

    public void setJobTitle(String jobTitle) {
        this.jobTitle = jobTitle;
    }

    public String getDepartment() {
        return department;
    }

    public void setDepartment(String department) {
        this.department = department;
    }

    public String getOpportunityType() {
        return opportunityType;
    }

    public void setOpportunityType(String opportunityType) {
        this.opportunityType = opportunityType;
    }

    public String getJobRole() {
        return jobRole;
    }

    public void setJobRole(String jobRole) {
        this.jobRole = jobRole;
    }

    public Integer getOpenings() {
        return openings;
    }

    public void setOpenings(Integer openings) {
        this.openings = openings;
    }

    public Long getCompanyId() {
        return companyId;
    }

    public void setCompanyId(Long companyId) {
        this.companyId = companyId;
    }

    public String getCompanyName() {
        return companyName;
    }

    public void setCompanyName(String companyName) {
        this.companyName = companyName;
    }

    public String getCompanyLogoUrl() {
        return companyLogoUrl;
    }

    public void setCompanyLogoUrl(String companyLogoUrl) {
        this.companyLogoUrl = companyLogoUrl;
    }

    public String getCompanyLocation() {
        return companyLocation;
    }

    public void setCompanyLocation(String companyLocation) {
        this.companyLocation = companyLocation;
    }

    public ApplicationStatus getStatus() {
        return status;
    }

    public void setStatus(ApplicationStatus status) {
        this.status = status;
    }

    public String getCoverNote() {
        return coverNote;
    }

    public void setCoverNote(String coverNote) {
        this.coverNote = coverNote;
    }

    public String getResumeUrl() {
        return resumeUrl;
    }

    public void setResumeUrl(String resumeUrl) {
        this.resumeUrl = resumeUrl;
    }

    public String getResumeFileName() {
        return resumeFileName;
    }

    public void setResumeFileName(String resumeFileName) {
        this.resumeFileName = resumeFileName;
    }

    public Integer getYearsOfExperience() {
        return yearsOfExperience;
    }

    public void setYearsOfExperience(Integer yearsOfExperience) {
        this.yearsOfExperience = yearsOfExperience;
    }

    public Long getExpectedSalary() {
        return expectedSalary;
    }

    public void setExpectedSalary(Long expectedSalary) {
        this.expectedSalary = expectedSalary;
    }

    public String getExpectedSalaryCurrency() {
        return expectedSalaryCurrency;
    }

    public void setExpectedSalaryCurrency(String expectedSalaryCurrency) {
        this.expectedSalaryCurrency = expectedSalaryCurrency;
    }

    public String getNoticePeriod() {
        return noticePeriod;
    }

    public void setNoticePeriod(String noticePeriod) {
        this.noticePeriod = noticePeriod;
    }

    public String getEmployerFeedback() {
        return employerFeedback;
    }

    public void setEmployerFeedback(String employerFeedback) {
        this.employerFeedback = employerFeedback;
    }

    public String getInternalNotes() {
        return internalNotes;
    }

    public void setInternalNotes(String internalNotes) {
        this.internalNotes = internalNotes;
    }

    public Instant getInterviewScheduledAt() {
        return interviewScheduledAt;
    }

    public void setInterviewScheduledAt(Instant interviewScheduledAt) {
        this.interviewScheduledAt = interviewScheduledAt;
    }

    public InterviewType getInterviewType() {
        return interviewType;
    }

    public void setInterviewType(InterviewType interviewType) {
        this.interviewType = interviewType;
    }

    public String getMeetingLink() {
        return meetingLink;
    }

    public void setMeetingLink(String meetingLink) {
        this.meetingLink = meetingLink;
    }

    public String getInterviewerName() {
        return interviewerName;
    }

    public void setInterviewerName(String interviewerName) {
        this.interviewerName = interviewerName;
    }

    public String getInterviewNotes() {
        return interviewNotes;
    }

    public void setInterviewNotes(String interviewNotes) {
        this.interviewNotes = interviewNotes;
    }

    public CandidateInterviewStatus getCandidateInterviewStatus() {
        return candidateInterviewStatus;
    }

    public void setCandidateInterviewStatus(CandidateInterviewStatus candidateInterviewStatus) {
        this.candidateInterviewStatus = candidateInterviewStatus;
    }

    public String getCandidateResponseNote() {
        return candidateResponseNote;
    }

    public void setCandidateResponseNote(String candidateResponseNote) {
        this.candidateResponseNote = candidateResponseNote;
    }

    public Instant getAppliedAt() {
        return appliedAt;
    }

    public void setAppliedAt(Instant appliedAt) {
        this.appliedAt = appliedAt;
    }

    public Instant getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(Instant updatedAt) {
        this.updatedAt = updatedAt;
    }

    public Instant getReviewedAt() {
        return reviewedAt;
    }

    public void setReviewedAt(Instant reviewedAt) {
        this.reviewedAt = reviewedAt;
    }

    public Instant getStatusChangedAt() {
        return statusChangedAt;
    }

    public void setStatusChangedAt(Instant statusChangedAt) {
        this.statusChangedAt = statusChangedAt;
    }

    public Long getOfferSalary() {
        return offerSalary;
    }

    public void setOfferSalary(Long offerSalary) {
        this.offerSalary = offerSalary;
    }

    public String getOfferCurrency() {
        return offerCurrency;
    }

    public void setOfferCurrency(String offerCurrency) {
        this.offerCurrency = offerCurrency;
    }

    public String getOfferJoiningDate() {
        return offerJoiningDate;
    }

    public void setOfferJoiningDate(String offerJoiningDate) {
        this.offerJoiningDate = offerJoiningDate;
    }

    public String getOfferLetterUrl() {
        return offerLetterUrl;
    }

    public void setOfferLetterUrl(String offerLetterUrl) {
        this.offerLetterUrl = offerLetterUrl;
    }

    public String getOfferNotes() {
        return offerNotes;
    }

    public void setOfferNotes(String offerNotes) {
        this.offerNotes = offerNotes;
    }

    public Instant getOfferExtendedAt() {
        return offerExtendedAt;
    }

    public void setOfferExtendedAt(Instant offerExtendedAt) {
        this.offerExtendedAt = offerExtendedAt;
    }

    public Instant getOfferAcceptedAt() {
        return offerAcceptedAt;
    }

    public void setOfferAcceptedAt(Instant offerAcceptedAt) {
        this.offerAcceptedAt = offerAcceptedAt;
    }

    public Instant getOfferDeclinedAt() {
        return offerDeclinedAt;
    }

    public void setOfferDeclinedAt(Instant offerDeclinedAt) {
        this.offerDeclinedAt = offerDeclinedAt;
    }

    public String getOfferDeclineReason() {
        return offerDeclineReason;
    }

    public void setOfferDeclineReason(String offerDeclineReason) {
        this.offerDeclineReason = offerDeclineReason;
    }
}

