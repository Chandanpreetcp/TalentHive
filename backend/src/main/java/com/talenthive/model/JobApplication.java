package com.talenthive.model;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "job_applications", uniqueConstraints = {
        @UniqueConstraint(name = "uk_job_app_candidate_job", columnNames = {"candidate_user_id", "job_id"})
}, indexes = {
        @Index(name = "idx_job_app_candidate", columnList = "candidate_user_id"),
        @Index(name = "idx_job_app_job", columnList = "job_id"),
        @Index(name = "idx_job_app_status", columnList = "status"),
        @Index(name = "idx_job_app_applied_at", columnList = "applied_at")
})
public class JobApplication {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id", updatable = false, nullable = false)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "candidate_user_id", nullable = false)
    private User candidate;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "job_id", nullable = false)
    private WorkforceRequirement job;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, length = 35)
    private ApplicationStatus status = ApplicationStatus.APPLIED;

    @Column(name = "candidate_full_name", length = 150)
    private String candidateFullName;

    @Column(name = "candidate_email", length = 150)
    private String candidateEmail;

    @Column(name = "candidate_phone", length = 35)
    private String candidatePhone;

    @Column(name = "candidate_headline", length = 200)
    private String candidateHeadline;

    @Column(name = "cover_note", columnDefinition = "TEXT")
    private String coverNote;

    @Column(name = "resume_url", length = 500)
    private String resumeUrl;

    @Column(name = "resume_file_name", length = 200)
    private String resumeFileName;

    @Column(name = "years_of_experience")
    private Integer yearsOfExperience;

    @Column(name = "expected_salary")
    private Long expectedSalary;

    @Column(name = "expected_salary_currency", length = 10)
    private String expectedSalaryCurrency = "INR";

    @Column(name = "notice_period", length = 50)
    private String noticePeriod;

    @Column(name = "employer_feedback", columnDefinition = "TEXT")
    private String employerFeedback;

    @Column(name = "internal_notes", columnDefinition = "TEXT")
    private String internalNotes;

    // Interview Request Details
    @Column(name = "interview_scheduled_at")
    private Instant interviewScheduledAt;

    @Enumerated(EnumType.STRING)
    @Column(name = "interview_type", length = 25)
    private InterviewType interviewType;

    @Column(name = "meeting_link", length = 500)
    private String meetingLink;

    @Column(name = "interviewer_name", length = 150)
    private String interviewerName;

    @Column(name = "interview_notes", columnDefinition = "TEXT")
    private String interviewNotes;

    @Enumerated(EnumType.STRING)
    @Column(name = "candidate_interview_status", length = 30)
    private CandidateInterviewStatus candidateInterviewStatus;

    @Column(name = "candidate_response_note", columnDefinition = "TEXT")
    private String candidateResponseNote;

    // Offer Stage Details
    @Column(name = "offer_salary")
    private Long offerSalary;

    @Column(name = "offer_currency", length = 10)
    private String offerCurrency = "INR";

    @Column(name = "offer_joining_date", length = 50)
    private String offerJoiningDate;

    @Column(name = "offer_letter_url", length = 500)
    private String offerLetterUrl;

    @Column(name = "offer_notes", columnDefinition = "TEXT")
    private String offerNotes;

    @Column(name = "offer_extended_at")
    private Instant offerExtendedAt;

    @Column(name = "offer_accepted_at")
    private Instant offerAcceptedAt;

    @Column(name = "offer_declined_at")
    private Instant offerDeclinedAt;

    @Column(name = "offer_decline_reason", columnDefinition = "TEXT")
    private String offerDeclineReason;

    // Timestamps
    @Column(name = "applied_at", nullable = false, updatable = false)
    private Instant appliedAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    @Column(name = "reviewed_at")
    private Instant reviewedAt;

    @Column(name = "status_changed_at")
    private Instant statusChangedAt;

    public JobApplication() {
    }

    public JobApplication(User candidate, WorkforceRequirement job) {
        this.candidate = candidate;
        this.job = job;
        this.status = ApplicationStatus.APPLIED;
    }

    @PrePersist
    protected void onCreate() {
        Instant now = Instant.now();
        this.appliedAt = now;
        this.updatedAt = now;
        this.statusChangedAt = now;
    }

    @PreUpdate
    protected void onUpdate() {
        this.updatedAt = Instant.now();
    }

    // Getters and Setters

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public User getCandidate() {
        return candidate;
    }

    public void setCandidate(User candidate) {
        this.candidate = candidate;
    }

    public WorkforceRequirement getJob() {
        return job;
    }

    public void setJob(WorkforceRequirement job) {
        this.job = job;
    }

    public ApplicationStatus getStatus() {
        return status;
    }

    public void setStatus(ApplicationStatus status) {
        this.status = status;
        this.statusChangedAt = Instant.now();
        if (status == ApplicationStatus.UNDER_REVIEW && this.reviewedAt == null) {
            this.reviewedAt = Instant.now();
        }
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

