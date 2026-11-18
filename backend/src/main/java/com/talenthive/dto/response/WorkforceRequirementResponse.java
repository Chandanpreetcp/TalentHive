package com.talenthive.dto.response;

import com.talenthive.model.RequirementStatus;
import com.talenthive.model.WorkforceRequirement;

import java.time.Instant;

public class WorkforceRequirementResponse {

    private Long id;
    private Long companyProfileId;
    private String companyName;
    private String companyLogoUrl;
    private String companyLocation;
    private String title;
    private String opportunityType;
    private String department;
    private String jobRole;
    private Integer openings;
    private String salary;
    private String jobDescription;
    private RequirementStatus status;
    private com.talenthive.model.HiringType hiringType;
    private com.talenthive.model.PostingTarget postingTarget;
    private String clientCompanyName;
    private Long sourceRequirementId;
    private String externalApplyUrl;
    private Boolean postedByAdmin;
    private String moderationStatus;
    private String moderationNotes;
    private boolean deleted;
    private Instant deletedAt;
    private Instant createdAt;
    private Instant updatedAt;
    private Instant postedAt;

    public WorkforceRequirementResponse() {
    }

    public static WorkforceRequirementResponse fromEntity(WorkforceRequirement entity) {
        WorkforceRequirementResponse response = new WorkforceRequirementResponse();
        response.setId(entity.getId());
        if (entity.getCompanyProfile() != null) {
            response.setCompanyProfileId(entity.getCompanyProfile().getId());
            response.setCompanyName(entity.getCompanyProfile().getCompanyName());
            response.setCompanyLogoUrl(entity.getCompanyProfile().getLogoUrl());
            response.setCompanyLocation(entity.getCompanyProfile().getOfficeLocation());
            boolean isAdmin = false;
            if (entity.getCompanyProfile().getEmployer() != null && entity.getCompanyProfile().getEmployer().getRole() != null) {
                isAdmin = entity.getCompanyProfile().getEmployer().getRole() == com.talenthive.model.Role.ADMIN;
            }
            if (!isAdmin && entity.getCompanyProfile().getCompanyName() != null) {
                isAdmin = "TalentHive".equalsIgnoreCase(entity.getCompanyProfile().getCompanyName().trim());
            }
            response.setPostedByAdmin(isAdmin);
        }
        response.setTitle(entity.getTitle());
        response.setOpportunityType(entity.getOpportunityType());
        response.setDepartment(entity.getDepartment());
        response.setJobRole(entity.getJobRole());
        response.setOpenings(entity.getOpenings());
        response.setSalary(entity.getSalary());
        response.setJobDescription(entity.getJobDescription());
        response.setStatus(entity.getStatus());
        response.setHiringType(entity.getHiringType());
        response.setPostingTarget(entity.getPostingTarget());
        response.setClientCompanyName(entity.getClientCompanyName());
        response.setSourceRequirementId(entity.getSourceRequirementId());
        response.setExternalApplyUrl(entity.getExternalApplyUrl());
        response.setModerationStatus(entity.getModerationStatus());
        response.setModerationNotes(entity.getModerationNotes());
        response.setDeleted(entity.isDeleted());
        response.setDeletedAt(entity.getDeletedAt());
        response.setCreatedAt(entity.getCreatedAt());
        response.setUpdatedAt(entity.getUpdatedAt());
        response.setPostedAt(entity.getPostedAt());
        return response;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getCompanyProfileId() {
        return companyProfileId;
    }

    public void setCompanyProfileId(Long companyProfileId) {
        this.companyProfileId = companyProfileId;
    }

    public String getCompanyName() {
        return companyName;
    }

    public void setCompanyName(String companyName) {
        this.companyName = companyName;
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

    public String getSalary() {
        return salary;
    }

    public void setSalary(String salary) {
        this.salary = salary;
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

    public com.talenthive.model.HiringType getHiringType() {
        return hiringType;
    }

    public void setHiringType(com.talenthive.model.HiringType hiringType) {
        this.hiringType = hiringType;
    }

    public String getExternalApplyUrl() {
        return externalApplyUrl;
    }

    public void setExternalApplyUrl(String externalApplyUrl) {
        this.externalApplyUrl = externalApplyUrl;
    }

    public Boolean getPostedByAdmin() {
        return postedByAdmin;
    }

    public void setPostedByAdmin(Boolean postedByAdmin) {
        this.postedByAdmin = postedByAdmin;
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

    public com.talenthive.model.PostingTarget getPostingTarget() {
        return postingTarget;
    }

    public void setPostingTarget(com.talenthive.model.PostingTarget postingTarget) {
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
