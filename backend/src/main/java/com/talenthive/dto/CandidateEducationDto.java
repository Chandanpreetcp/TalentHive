package com.talenthive.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.talenthive.model.CandidateEducation;

public class CandidateEducationDto {

    private Long id;
    private String institution;
    private String degree;
    private String fieldOfStudy;
    private String location;
    private String startDate;
    private String endDate;

    @JsonProperty("isCurrent")
    private Boolean isCurrent = false;

    private String grade;
    private Integer displayOrder;

    public CandidateEducationDto() {
    }

    public CandidateEducationDto(Long id, String institution, String degree, String fieldOfStudy,
                                 String location, String startDate, String endDate,
                                 Boolean isCurrent, String grade, Integer displayOrder) {
        this.id = id;
        this.institution = institution;
        this.degree = degree;
        this.fieldOfStudy = fieldOfStudy;
        this.location = location;
        this.startDate = startDate;
        this.endDate = endDate;
        this.isCurrent = Boolean.TRUE.equals(isCurrent);
        this.grade = grade;
        this.displayOrder = displayOrder;
    }

    public static CandidateEducationDto fromEntity(CandidateEducation entity) {
        if (entity == null) {
            return null;
        }
        return new CandidateEducationDto(
                entity.getId(),
                entity.getInstitution(),
                entity.getDegree(),
                entity.getFieldOfStudy(),
                entity.getLocation(),
                entity.getStartDate(),
                entity.getEndDate(),
                entity.isCurrent(),
                entity.getGrade(),
                entity.getDisplayOrder()
        );
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getInstitution() {
        return institution;
    }

    public void setInstitution(String institution) {
        this.institution = institution;
    }

    public String getDegree() {
        return degree;
    }

    public void setDegree(String degree) {
        this.degree = degree;
    }

    public String getFieldOfStudy() {
        return fieldOfStudy;
    }

    public void setFieldOfStudy(String fieldOfStudy) {
        this.fieldOfStudy = fieldOfStudy;
    }

    public String getLocation() {
        return location;
    }

    public void setLocation(String location) {
        this.location = location;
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

    public String getGrade() {
        return grade;
    }

    public void setGrade(String grade) {
        this.grade = grade;
    }

    public Integer getDisplayOrder() {
        return displayOrder;
    }

    public void setDisplayOrder(Integer displayOrder) {
        this.displayOrder = displayOrder;
    }
}
