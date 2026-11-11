package com.talenthive.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;

@Entity
@Table(name = "candidate_skills", indexes = {
        @Index(name = "idx_cand_skill_profile_id", columnList = "candidate_profile_id")
})
public class CandidateSkill {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id", updatable = false, nullable = false)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "candidate_profile_id", nullable = false)
    @JsonIgnore
    private CandidateProfile candidateProfile;

    @Column(name = "name", nullable = false, length = 100)
    private String name;

    @Column(name = "proficiency", length = 50)
    private String proficiency; // Beginner, Intermediate, Advanced, Expert

    @Column(name = "years_of_experience")
    private Integer yearsOfExperience;

    public CandidateSkill() {
    }

    public CandidateSkill(CandidateProfile candidateProfile, String name, String proficiency, Integer yearsOfExperience) {
        this.candidateProfile = candidateProfile;
        this.name = name;
        this.proficiency = proficiency;
        this.yearsOfExperience = yearsOfExperience;
    }

    // Getters and Setters
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public CandidateProfile getCandidateProfile() {
        return candidateProfile;
    }

    public void setCandidateProfile(CandidateProfile candidateProfile) {
        this.candidateProfile = candidateProfile;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getProficiency() {
        return proficiency;
    }

    public void setProficiency(String proficiency) {
        this.proficiency = proficiency;
    }

    public Integer getYearsOfExperience() {
        return yearsOfExperience;
    }

    public void setYearsOfExperience(Integer yearsOfExperience) {
        this.yearsOfExperience = yearsOfExperience;
    }
}

