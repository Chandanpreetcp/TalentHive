package com.talenthive.dto.response;

import com.talenthive.model.SavedJob;
import com.talenthive.model.WorkforceRequirement;

import java.time.Instant;

public class SavedJobResponse {

    private Long id;
    private Long jobId;
    private String jobTitle;
    private String department;
    private String opportunityType;
    private String jobRole;
    private Integer openings;
    private String jobDescription;

    private Long companyId;
    private String companyName;
    private String companyLogoUrl;
    private String companyLocation;

    private String notes;
    private Instant savedAt;
    private Instant postedAt;

    public SavedJobResponse() {
    }

    public static SavedJobResponse fromEntity(SavedJob saved) {
        SavedJobResponse res = new SavedJobResponse();
        res.setId(saved.getId());
        res.setNotes(saved.getNotes());
        res.setSavedAt(saved.getSavedAt());

        WorkforceRequirement job = saved.getJob();
        if (job != null) {
            res.setJobId(job.getId());
            res.setJobTitle(job.getTitle());
            res.setDepartment(job.getDepartment());
            res.setOpportunityType(job.getOpportunityType());
            res.setJobRole(job.getJobRole());
            res.setOpenings(job.getOpenings());
            res.setJobDescription(job.getJobDescription());
            res.setPostedAt(job.getPostedAt());

            if (job.getCompanyProfile() != null) {
                res.setCompanyId(job.getCompanyProfile().getId());
                res.setCompanyName(job.getCompanyProfile().getCompanyName());
                res.setCompanyLogoUrl(job.getCompanyProfile().getLogoUrl());
                res.setCompanyLocation(job.getCompanyProfile().getOfficeLocation());
            }
        }

        return res;
    }

    // Getters and Setters

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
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

    public String getJobDescription() {
        return jobDescription;
    }

    public void setJobDescription(String jobDescription) {
        this.jobDescription = jobDescription;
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

    public String getNotes() {
        return notes;
    }

    public void setNotes(String notes) {
        this.notes = notes;
    }

    public Instant getSavedAt() {
        return savedAt;
    }

    public void setSavedAt(Instant savedAt) {
        this.savedAt = savedAt;
    }

    public Instant getPostedAt() {
        return postedAt;
    }

    public void setPostedAt(Instant postedAt) {
        this.postedAt = postedAt;
    }
}

