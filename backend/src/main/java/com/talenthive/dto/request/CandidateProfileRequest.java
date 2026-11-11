package com.talenthive.dto.request;

import com.talenthive.dto.CandidateCertificationDto;
import com.talenthive.dto.CandidateEducationDto;
import com.talenthive.dto.CandidateExperienceDto;
import com.talenthive.dto.CandidateSkillDto;
import jakarta.validation.constraints.Size;

import java.util.ArrayList;
import java.util.List;

public class CandidateProfileRequest {

    @Size(max = 200, message = "Headline must not exceed 200 characters")
    private String headline;

    @Size(max = 5000, message = "Summary must not exceed 5000 characters")
    private String summary;

    @Size(max = 30, message = "Phone must not exceed 30 characters")
    private String phone;

    @Size(max = 100, message = "City must not exceed 100 characters")
    private String city;

    @Size(max = 100, message = "State must not exceed 100 characters")
    private String state;

    @Size(max = 100, message = "Country must not exceed 100 characters")
    private String country;

    @Size(max = 20, message = "Postal code must not exceed 20 characters")
    private String postalCode;

    @Size(max = 50, message = "Remote preference must not exceed 50 characters")
    private String remotePreference;

    private Boolean openToRelocation;

    @Size(max = 150, message = "Current job title must not exceed 150 characters")
    private String currentJobTitle;

    private Integer yearsOfExperience;

    @Size(max = 150, message = "Desired job title must not exceed 150 characters")
    private String desiredJobTitle;

    @Size(max = 100, message = "Desired job type must not exceed 100 characters")
    private String desiredJobType;

    private Long expectedSalary;

    @Size(max = 10, message = "Salary currency must not exceed 10 characters")
    private String expectedSalaryCurrency;

    @Size(max = 20, message = "Salary period must not exceed 20 characters")
    private String expectedSalaryPeriod;

    @Size(max = 50, message = "Notice period must not exceed 50 characters")
    private String noticePeriod;

    @Size(max = 250, message = "LinkedIn URL must not exceed 250 characters")
    private String linkedinUrl;

    @Size(max = 250, message = "GitHub URL must not exceed 250 characters")
    private String githubUrl;

    @Size(max = 250, message = "Portfolio URL must not exceed 250 characters")
    private String portfolioUrl;

    @Size(max = 500, message = "Resume URL must not exceed 500 characters")
    private String resumeUrl;

    @Size(max = 200, message = "Resume file name must not exceed 200 characters")
    private String resumeFileName;

    private Boolean isPublic;

    private List<CandidateExperienceDto> experiences = new ArrayList<>();
    private List<CandidateEducationDto> educations = new ArrayList<>();
    private List<CandidateSkillDto> skills = new ArrayList<>();
    private List<CandidateCertificationDto> certifications = new ArrayList<>();

    public CandidateProfileRequest() {
    }

    // Getters and Setters
    public String getHeadline() {
        return headline;
    }

    public void setHeadline(String headline) {
        this.headline = headline;
    }

    public String getSummary() {
        return summary;
    }

    public void setSummary(String summary) {
        this.summary = summary;
    }

    public String getPhone() {
        return phone;
    }

    public void setPhone(String phone) {
        this.phone = phone;
    }

    public String getCity() {
        return city;
    }

    public void setCity(String city) {
        this.city = city;
    }

    public String getState() {
        return state;
    }

    public void setState(String state) {
        this.state = state;
    }

    public String getCountry() {
        return country;
    }

    public void setCountry(String country) {
        this.country = country;
    }

    public String getPostalCode() {
        return postalCode;
    }

    public void setPostalCode(String postalCode) {
        this.postalCode = postalCode;
    }

    public String getRemotePreference() {
        return remotePreference;
    }

    public void setRemotePreference(String remotePreference) {
        this.remotePreference = remotePreference;
    }

    public Boolean getOpenToRelocation() {
        return openToRelocation;
    }

    public void setOpenToRelocation(Boolean openToRelocation) {
        this.openToRelocation = openToRelocation;
    }

    public String getCurrentJobTitle() {
        return currentJobTitle;
    }

    public void setCurrentJobTitle(String currentJobTitle) {
        this.currentJobTitle = currentJobTitle;
    }

    public Integer getYearsOfExperience() {
        return yearsOfExperience;
    }

    public void setYearsOfExperience(Integer yearsOfExperience) {
        this.yearsOfExperience = yearsOfExperience;
    }

    public String getDesiredJobTitle() {
        return desiredJobTitle;
    }

    public void setDesiredJobTitle(String desiredJobTitle) {
        this.desiredJobTitle = desiredJobTitle;
    }

    public String getDesiredJobType() {
        return desiredJobType;
    }

    public void setDesiredJobType(String desiredJobType) {
        this.desiredJobType = desiredJobType;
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

    public String getExpectedSalaryPeriod() {
        return expectedSalaryPeriod;
    }

    public void setExpectedSalaryPeriod(String expectedSalaryPeriod) {
        this.expectedSalaryPeriod = expectedSalaryPeriod;
    }

    public String getNoticePeriod() {
        return noticePeriod;
    }

    public void setNoticePeriod(String noticePeriod) {
        this.noticePeriod = noticePeriod;
    }

    public String getLinkedinUrl() {
        return linkedinUrl;
    }

    public void setLinkedinUrl(String linkedinUrl) {
        this.linkedinUrl = linkedinUrl;
    }

    public String getGithubUrl() {
        return githubUrl;
    }

    public void setGithubUrl(String githubUrl) {
        this.githubUrl = githubUrl;
    }

    public String getPortfolioUrl() {
        return portfolioUrl;
    }

    public void setPortfolioUrl(String portfolioUrl) {
        this.portfolioUrl = portfolioUrl;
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

    public Boolean getIsPublic() {
        return isPublic;
    }

    public void setIsPublic(Boolean aPublic) {
        isPublic = aPublic;
    }

    public List<CandidateExperienceDto> getExperiences() {
        return experiences;
    }

    public void setExperiences(List<CandidateExperienceDto> experiences) {
        this.experiences = experiences;
    }

    public List<CandidateEducationDto> getEducations() {
        return educations;
    }

    public void setEducations(List<CandidateEducationDto> educations) {
        this.educations = educations;
    }

    public List<CandidateSkillDto> getSkills() {
        return skills;
    }

    public void setSkills(List<CandidateSkillDto> skills) {
        this.skills = skills;
    }

    public List<CandidateCertificationDto> getCertifications() {
        return certifications;
    }

    public void setCertifications(List<CandidateCertificationDto> certifications) {
        this.certifications = certifications;
    }
}

