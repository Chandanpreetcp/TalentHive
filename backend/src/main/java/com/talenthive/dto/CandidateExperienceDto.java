package com.talenthive.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.talenthive.model.CandidateExperience;

public class CandidateExperienceDto {

    private Long id;
    private String jobTitle;
    private String companyName;
    private String location;
    private String workplaceType;
    private String startDate;
    private String endDate;

    @JsonProperty("isCurrent")
    private Boolean isCurrent = false;

    private String description;
    private Integer displayOrder;

    public CandidateExperienceDto() {
    }

    public CandidateExperienceDto(Long id, String jobTitle, String companyName, String location,
                                  String workplaceType, String startDate, String endDate,
                                  Boolean isCurrent, String description, Integer displayOrder) {
        this.id = id;
        this.jobTitle = jobTitle;
        this.companyName = companyName;
        this.location = location;
        this.workplaceType = workplaceType;
        this.startDate = startDate;
        this.endDate = endDate;
        this.isCurrent = Boolean.TRUE.equals(isCurrent);
        this.description = description;
        this.displayOrder = displayOrder;
    }

    public static CandidateExperienceDto fromEntity(CandidateExperience entity) {
        if (entity == null) {
            return null;
        }
        return new CandidateExperienceDto(
                entity.getId(),
                entity.getJobTitle(),
                entity.getCompanyName(),
                entity.getLocation(),
                entity.getWorkplaceType(),
                entity.getStartDate(),
                entity.getEndDate(),
                entity.isCurrent(),
                entity.getDescription(),
                entity.getDisplayOrder()
        );
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getJobTitle() {
        return jobTitle;
    }

    public void setJobTitle(String jobTitle) {
        this.jobTitle = jobTitle;
    }

    public String getCompanyName() {
        return companyName;
    }

    public void setCompanyName(String companyName) {
        this.companyName = companyName;
    }

    public String getLocation() {
        return location;
    }

    public void setLocation(String location) {
        this.location = location;
    }

    public String getWorkplaceType() {
        return workplaceType;
    }

    public void setWorkplaceType(String workplaceType) {
        this.workplaceType = workplaceType;
    }

    public String getStartDate() {
        return startDate;
    }

    public void setStartDate(String startDate) {
        this.startDate = startDate;
    }

    public String getEndDate() {
        return endDate;
    }

    public void setEndDate(String endDate) {
        this.endDate = endDate;
    }

    @JsonProperty("isCurrent")
    public Boolean isCurrent() {
        return Boolean.TRUE.equals(isCurrent);
    }

    public Boolean getIsCurrent() {
        return Boolean.TRUE.equals(isCurrent);
    }

    @JsonProperty("isCurrent")
    public void setIsCurrent(Boolean isCurrent) {
        this.isCurrent = Boolean.TRUE.equals(isCurrent);
    }

    public void setCurrent(Boolean current) {
        this.isCurrent = Boolean.TRUE.equals(current);
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public Integer getDisplayOrder() {
        return displayOrder;
    }

    public void setDisplayOrder(Integer displayOrder) {
        this.displayOrder = displayOrder;
    }
}
