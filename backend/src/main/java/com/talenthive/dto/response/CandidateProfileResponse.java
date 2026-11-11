package com.talenthive.dto.response;

import com.talenthive.dto.CandidateCertificationDto;
import com.talenthive.dto.CandidateEducationDto;
import com.talenthive.dto.CandidateExperienceDto;
import com.talenthive.dto.CandidateSkillDto;
import com.talenthive.model.CandidateProfile;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

public class CandidateProfileResponse {

    private Long id;
    private Long candidateId;
    private String candidateEmail;
    private String candidateFirstName;
    private String candidateLastName;
    private String candidatePhone;
    private String headline;
    private String summary;
    private String phone;
    private String city;
    private String state;
    private String country;
    private String postalCode;
    private String remotePreference;
    private boolean openToRelocation;
    private String currentJobTitle;
    private Integer yearsOfExperience;
    private String desiredJobTitle;
    private String desiredJobType;
    private Long expectedSalary;
    private String expectedSalaryCurrency;
    private String expectedSalaryPeriod;
    private String noticePeriod;
    private String linkedinUrl;
    private String githubUrl;
    private String portfolioUrl;
    private String resumeUrl;
    private String resumeFileName;
    private Instant resumeUpdatedAt;
    private boolean isPublic;
    private int completionPercentage;

    private List<CandidateExperienceDto> experiences = new ArrayList<>();
    private List<CandidateEducationDto> educations = new ArrayList<>();
    private List<CandidateSkillDto> skills = new ArrayList<>();
    private List<CandidateCertificationDto> certifications = new ArrayList<>();

    private Instant createdAt;
    private Instant updatedAt;

    public CandidateProfileResponse() {
    }

    public static CandidateProfileResponse fromEntity(CandidateProfile entity) {
        if (entity == null) {
            return null;
        }

        CandidateProfileResponse response = new CandidateProfileResponse();
        response.setId(entity.getId());
        if (entity.getCandidate() != null) {
            response.setCandidateId(entity.getCandidate().getId());
            response.setCandidateEmail(entity.getCandidate().getEmail());
            response.setCandidateFirstName(entity.getCandidate().getFirstName());
            response.setCandidateLastName(entity.getCandidate().getLastName());
            response.setCandidatePhone(entity.getCandidate().getPhone());
        }

        response.setHeadline(entity.getHeadline());
        response.setSummary(entity.getSummary());
        response.setPhone(entity.getPhone() != null && !entity.getPhone().isBlank()
                ? entity.getPhone()
                : (entity.getCandidate() != null ? entity.getCandidate().getPhone() : null));
        response.setCity(entity.getCity());
        response.setState(entity.getState());
        response.setCountry(entity.getCountry());
        response.setPostalCode(entity.getPostalCode());
        response.setRemotePreference(entity.getRemotePreference());
        response.setOpenToRelocation(entity.isOpenToRelocation());
        response.setCurrentJobTitle(entity.getCurrentJobTitle());
        response.setYearsOfExperience(entity.getYearsOfExperience());
        response.setDesiredJobTitle(entity.getDesiredJobTitle());
        response.setDesiredJobType(entity.getDesiredJobType());
        response.setExpectedSalary(entity.getExpectedSalary());
        response.setExpectedSalaryCurrency(entity.getExpectedSalaryCurrency());
        response.setExpectedSalaryPeriod(entity.getExpectedSalaryPeriod());
        response.setNoticePeriod(entity.getNoticePeriod());
        response.setLinkedinUrl(entity.getLinkedinUrl());
        response.setGithubUrl(entity.getGithubUrl());
        response.setPortfolioUrl(entity.getPortfolioUrl());
        response.setResumeUrl(entity.getResumeUrl());
        response.setResumeFileName(entity.getResumeFileName());
        response.setResumeUpdatedAt(entity.getResumeUpdatedAt());
        response.setPublic(entity.isPublic());
        response.setCreatedAt(entity.getCreatedAt());
        response.setUpdatedAt(entity.getUpdatedAt());

        if (entity.getExperiences() != null) {
            response.setExperiences(entity.getExperiences().stream()
                    .map(CandidateExperienceDto::fromEntity)
                    .collect(Collectors.toList()));
        }

        if (entity.getEducations() != null) {
            response.setEducations(entity.getEducations().stream()
                    .map(CandidateEducationDto::fromEntity)
                    .collect(Collectors.toList()));
        }

        if (entity.getSkills() != null) {
            response.setSkills(entity.getSkills().stream()
                    .map(CandidateSkillDto::fromEntity)
                    .collect(Collectors.toList()));
        }

        if (entity.getCertifications() != null) {
            response.setCertifications(entity.getCertifications().stream()
                    .map(CandidateCertificationDto::fromEntity)
                    .collect(Collectors.toList()));
        }

        // Calculate profile completion percentage (Indeed-style score)
        int score = 0;
        if (entity.getHeadline() != null && !entity.getHeadline().isBlank()) score += 10;
        if (entity.getSummary() != null && !entity.getSummary().isBlank()) score += 10;
        if (entity.getCity() != null && !entity.getCity().isBlank()) score += 10;
        if (response.getExperiences() != null && !response.getExperiences().isEmpty()) score += 25;
        if (response.getEducations() != null && !response.getEducations().isEmpty()) score += 15;
        if (response.getSkills() != null && !response.getSkills().isEmpty()) {
            score += (response.getSkills().size() >= 3 ? 15 : 8);
        }
        if (entity.getResumeUrl() != null && !entity.getResumeUrl().isBlank()) score += 10;
        if ((entity.getLinkedinUrl() != null && !entity.getLinkedinUrl().isBlank()) ||
            (entity.getDesiredJobTitle() != null && !entity.getDesiredJobTitle().isBlank())) {
            score += 5;
        }

        response.setCompletionPercentage(Math.min(100, score));

        return response;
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

    public String getCandidateEmail() {
        return candidateEmail;
    }

    public void setCandidateEmail(String candidateEmail) {
        this.candidateEmail = candidateEmail;
    }

    public String getCandidateFirstName() {
        return candidateFirstName;
    }

    public void setCandidateFirstName(String candidateFirstName) {
        this.candidateFirstName = candidateFirstName;
    }

    public String getCandidateLastName() {
        return candidateLastName;
    }

    public void setCandidateLastName(String candidateLastName) {
        this.candidateLastName = candidateLastName;
    }

    public String getCandidatePhone() {
        return candidatePhone;
    }

    public void setCandidatePhone(String candidatePhone) {
        this.candidatePhone = candidatePhone;
    }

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

    public boolean isOpenToRelocation() {
        return openToRelocation;
    }

    public void setOpenToRelocation(boolean openToRelocation) {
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

    public Instant getResumeUpdatedAt() {
        return resumeUpdatedAt;
    }

    public void setResumeUpdatedAt(Instant resumeUpdatedAt) {
        this.resumeUpdatedAt = resumeUpdatedAt;
    }

    public boolean isPublic() {
        return isPublic;
    }

    public void setPublic(boolean aPublic) {
        isPublic = aPublic;
    }

    public int getCompletionPercentage() {
        return completionPercentage;
    }

    public void setCompletionPercentage(int completionPercentage) {
        this.completionPercentage = completionPercentage;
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
}

