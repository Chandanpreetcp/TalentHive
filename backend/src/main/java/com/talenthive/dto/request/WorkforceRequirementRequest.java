package com.talenthive.dto.request;

import com.talenthive.model.RequirementStatus;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public class WorkforceRequirementRequest {

    @NotBlank(message = "Requirement title is required")
    @Size(max = 200, message = "Requirement title must not exceed 200 characters")
    private String title;

    @NotBlank(message = "Opportunity type is required")
    @Size(max = 100, message = "Opportunity type must not exceed 100 characters")
    private String opportunityType;

    @NotBlank(message = "Department is required")
    @Size(max = 100, message = "Department must not exceed 100 characters")
    private String department;

    @NotBlank(message = "Job role / position is required")
    @Size(max = 150, message = "Job role must not exceed 150 characters")
    private String jobRole;

    @NotNull(message = "Number of openings is required")
    @Min(value = 1, message = "Number of openings must be at least 1")
    private Integer openings;

    @NotBlank(message = "Job description is required")
    private String jobDescription;

    @Size(max = 150, message = "Salary must not exceed 150 characters")
    private String salary;

    private RequirementStatus status;

    private com.talenthive.model.HiringType hiringType;
    private com.talenthive.model.PostingTarget postingTarget;
    private String clientCompanyName;
    private Long sourceRequirementId;
    private String externalApplyUrl;

    public WorkforceRequirementRequest() {
    }

    public WorkforceRequirementRequest(String title, String opportunityType, String department,
                                      String jobRole, Integer openings, String jobDescription,
                                      RequirementStatus status) {
        this.title = title;
        this.opportunityType = opportunityType;
        this.department = department;
        this.jobRole = jobRole;
        this.openings = openings;
        this.jobDescription = jobDescription;
        this.status = status;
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

    public String getSalary() {
        return salary;
    }

    public void setSalary(String salary) {
        this.salary = salary;
    }
}
