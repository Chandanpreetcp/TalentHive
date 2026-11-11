package com.talenthive.model;

import jakarta.persistence.*;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "candidate_profiles", indexes = {
        @Index(name = "idx_candidate_profiles_user_id", columnList = "user_id", unique = true)
})
public class CandidateProfile {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id", updatable = false, nullable = false)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false, unique = true)
    private User candidate;

    @Column(name = "headline", length = 200)
    private String headline;

    @Column(name = "summary", columnDefinition = "TEXT")
    private String summary;

    @Column(name = "phone", length = 30)
    private String phone;

    @Column(name = "city", length = 100)
    private String city;

    @Column(name = "state", length = 100)
    private String state;

    @Column(name = "country", length = 100)
    private String country;

    @Column(name = "postal_code", length = 20)
    private String postalCode;

    @Column(name = "remote_preference", length = 50)
    private String remotePreference = "OPEN_TO_ANY"; // REMOTE, HYBRID, ON_SITE, OPEN_TO_ANY

    @Column(name = "open_to_relocation", nullable = false)
    private boolean openToRelocation = true;

    @Column(name = "current_job_title", length = 150)
    private String currentJobTitle;

    @Column(name = "years_of_experience")
    private Integer yearsOfExperience = 0;

    @Column(name = "desired_job_title", length = 150)
    private String desiredJobTitle;

    @Column(name = "desired_job_type", length = 100)
    private String desiredJobType; // Full-time, Contract, Part-time, Internship

    @Column(name = "expected_salary")
    private Long expectedSalary;

    @Column(name = "expected_salary_currency", length = 10)
    private String expectedSalaryCurrency = "INR";

    @Column(name = "expected_salary_period", length = 20)
    private String expectedSalaryPeriod = "YEARLY";

    @Column(name = "notice_period", length = 50)
    private String noticePeriod = "Immediate";

    @Column(name = "linkedin_url", length = 250)
    private String linkedinUrl;

    @Column(name = "github_url", length = 250)
    private String githubUrl;

    @Column(name = "portfolio_url", length = 250)
    private String portfolioUrl;

    @Column(name = "resume_url", length = 500)
    private String resumeUrl;

    @Column(name = "resume_file_name", length = 200)
    private String resumeFileName;

    @Column(name = "resume_updated_at")
    private Instant resumeUpdatedAt;

    @Column(name = "is_public", nullable = false)
    private boolean isPublic = true;

    @OneToMany(mappedBy = "candidateProfile", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.LAZY)
    @OrderBy("displayOrder ASC")
    private List<CandidateExperience> experiences = new ArrayList<>();

    @OneToMany(mappedBy = "candidateProfile", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.LAZY)
    @OrderBy("displayOrder ASC")
    private List<CandidateEducation> educations = new ArrayList<>();

    @OneToMany(mappedBy = "candidateProfile", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.LAZY)
    private List<CandidateSkill> skills = new ArrayList<>();

    @OneToMany(mappedBy = "candidateProfile", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.LAZY)
    private List<CandidateCertification> certifications = new ArrayList<>();

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    public CandidateProfile() {
    }

    public CandidateProfile(User candidate) {
        this.candidate = candidate;
    }

    @PrePersist
    protected void onCreate() {
        Instant now = Instant.now();
        this.createdAt = now;
        this.updatedAt = now;
    }

    @PreUpdate
    protected void onUpdate() {
        this.updatedAt = Instant.now();
    }

    // Helper methods for bidirectional relationships
    public void addExperience(CandidateExperience experience) {
        experiences.add(experience);
        experience.setCandidateProfile(this);
    }

    public void removeExperience(CandidateExperience experience) {
        experiences.remove(experience);
        experience.setCandidateProfile(null);
    }

    public void addEducation(CandidateEducation education) {
        educations.add(education);
        education.setCandidateProfile(this);
    }

    public void removeEducation(CandidateEducation education) {
        educations.remove(education);
        education.setCandidateProfile(null);
    }

    public void addSkill(CandidateSkill skill) {
        skills.add(skill);
        skill.setCandidateProfile(this);
    }

    public void removeSkill(CandidateSkill skill) {
        skills.remove(skill);
        skill.setCandidateProfile(null);
    }

    public void addCertification(CandidateCertification certification) {
        certifications.add(certification);
        certification.setCandidateProfile(this);
    }

    public void removeCertification(CandidateCertification certification) {
        certifications.remove(certification);
        certification.setCandidateProfile(null);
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

    public List<CandidateExperience> getExperiences() {
        return experiences;
    }

    public void setExperiences(List<CandidateExperience> experiences) {
        this.experiences = experiences;
    }

    public List<CandidateEducation> getEducations() {
        return educations;
    }

    public void setEducations(List<CandidateEducation> educations) {
        this.educations = educations;
    }

    public List<CandidateSkill> getSkills() {
        return skills;
    }

    public void setSkills(List<CandidateSkill> skills) {
        this.skills = skills;
    }

    public List<CandidateCertification> getCertifications() {
        return certifications;
    }

    public void setCertifications(List<CandidateCertification> certifications) {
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

