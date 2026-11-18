package com.talenthive.model;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "workforce_requirements", indexes = {
        @Index(name = "idx_wf_req_company_profile", columnList = "company_profile_id"),
        @Index(name = "idx_wf_req_status", columnList = "status"),
        @Index(name = "idx_wf_req_company_profile_status", columnList = "company_profile_id, status"),
        @Index(name = "idx_wf_req_deleted", columnList = "deleted"),
        @Index(name = "idx_wf_req_company_deleted", columnList = "company_profile_id, deleted")
})
public class WorkforceRequirement {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id", updatable = false, nullable = false)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "company_profile_id", nullable = false)
    private CompanyProfile companyProfile;

    @Column(name = "title", nullable = false, length = 200)
    private String title;

    @Column(name = "opportunity_type", nullable = false, length = 100)
    private String opportunityType;

    @Column(name = "department", nullable = false, length = 100)
    private String department;

    @Column(name = "job_role", nullable = false, length = 150)
    private String jobRole;

    @Column(name = "openings", nullable = false)
    private Integer openings;

    @Column(name = "salary", length = 150)
    private String salary;

    @Column(name = "job_description", nullable = false, columnDefinition = "TEXT")
    private String jobDescription;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, length = 30)
    private RequirementStatus status = RequirementStatus.DRAFT;

    @Enumerated(EnumType.STRING)
    @Column(name = "hiring_type", length = 35)
    private HiringType hiringType = HiringType.HIRE_WITH_TALENTHIVE;

    @Enumerated(EnumType.STRING)
    @Column(name = "posting_target", length = 35)
    private PostingTarget postingTarget = PostingTarget.DIRECT_CANDIDATES;

    @Column(name = "client_company_name", length = 150)
    private String clientCompanyName;

    @Column(name = "source_requirement_id")
    private Long sourceRequirementId;

    @Column(name = "external_apply_url", length = 500)
    private String externalApplyUrl;

    @Column(name = "moderation_status", length = 30)
    private String moderationStatus = "APPROVED"; // APPROVED, PENDING_REVIEW, FLAGGED, REJECTED, SUSPENDED

    @Column(name = "moderation_notes", columnDefinition = "TEXT")
    private String moderationNotes;

    @Column(name = "deleted", nullable = false)
    private boolean deleted = false;

    @Column(name = "deleted_at")
    private Instant deletedAt;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    @Column(name = "posted_at")
    private Instant postedAt;

    public WorkforceRequirement() {
    }

    public WorkforceRequirement(CompanyProfile companyProfile, String title, String opportunityType,
                                String department, String jobRole, Integer openings,
                                String jobDescription, RequirementStatus status) {
        this.companyProfile = companyProfile;
        this.title = title;
        this.opportunityType = opportunityType;
        this.department = department;
        this.jobRole = jobRole;
        this.openings = openings;
        this.jobDescription = jobDescription;
        this.status = status != null ? status : RequirementStatus.DRAFT;
        if (this.status == RequirementStatus.POSTED) {
            this.postedAt = Instant.now();
        }
    }

    @PrePersist
    protected void onCreate() {
        Instant now = Instant.now();
        this.createdAt = now;
        this.updatedAt = now;
        if (this.status == null) {
            this.status = RequirementStatus.DRAFT;
        }
        if (this.status == RequirementStatus.POSTED && this.postedAt == null) {
            this.postedAt = now;
        }
    }

    @PreUpdate
    protected void onUpdate() {
        this.updatedAt = Instant.now();
        if (this.status == RequirementStatus.POSTED && this.postedAt == null) {
            this.postedAt = this.updatedAt;
        }
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public CompanyProfile getCompanyProfile() {
        return companyProfile;
    }

    public void setCompanyProfile(CompanyProfile companyProfile) {
        this.companyProfile = companyProfile;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getOpportunityType() {
        return opportunityType;
    }

    public void setOpportunityType(String opportunityType) {
        this.opportunityType = opportunityType;
    }

    public String getDepartment() {
        return department;
    }

    public void setDepartment(String department) {
        this.department = department;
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

    public String getJobDescription() {
        return jobDescription;
    }

    public void setJobDescription(String jobDescription) {
        this.jobDescription = jobDescription;
    }

    public RequirementStatus getStatus() {
        return status;
    }

    public void setStatus(RequirementStatus status) {
        this.status = status;
        if (status == RequirementStatus.POSTED && this.postedAt == null) {
            this.postedAt = Instant.now();
        }
    }

    public Instant getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(Instant createdAt) {
        this.createdAt = createdAt;
    }

    public Instant getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(Instant updatedAt) {
        this.updatedAt = updatedAt;
    }

    public Instant getPostedAt() {
        return postedAt;
    }

    public void setPostedAt(Instant postedAt) {
        this.postedAt = postedAt;
    }

    public String getSalary() {
        return salary;
    }

    public void setSalary(String salary) {
        this.salary = salary;
    }

    public boolean isDeleted() {
        return deleted;
    }

    public void setDeleted(boolean deleted) {
        this.deleted = deleted;
    }

    public Instant getDeletedAt() {
        return deletedAt;
    }

    public void setDeletedAt(Instant deletedAt) {
        this.deletedAt = deletedAt;
    }

    public HiringType getHiringType() {
        return hiringType;
    }

    public void setHiringType(HiringType hiringType) {
        this.hiringType = hiringType;
    }

    public String getExternalApplyUrl() {
        return externalApplyUrl;
    }

    public void setExternalApplyUrl(String externalApplyUrl) {
        this.externalApplyUrl = externalApplyUrl;
    }

    public String getModerationStatus() {
        return moderationStatus;
    }

    public void setModerationStatus(String moderationStatus) {
        this.moderationStatus = moderationStatus;
    }

    public String getModerationNotes() {
        return moderationNotes;
    }

    public void setModerationNotes(String moderationNotes) {
        this.moderationNotes = moderationNotes;
    }

    public PostingTarget getPostingTarget() {
        return postingTarget;
    }

    public void setPostingTarget(PostingTarget postingTarget) {
        this.postingTarget = postingTarget;
    }

    public String getClientCompanyName() {
        return clientCompanyName;
    }

    public void setClientCompanyName(String clientCompanyName) {
        this.clientCompanyName = clientCompanyName;
    }

    public Long getSourceRequirementId() {
        return sourceRequirementId;
    }

    public void setSourceRequirementId(Long sourceRequirementId) {
        this.sourceRequirementId = sourceRequirementId;
    }
}
