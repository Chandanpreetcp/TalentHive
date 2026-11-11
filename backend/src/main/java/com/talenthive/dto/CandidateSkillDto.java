package com.talenthive.dto;

import com.talenthive.model.CandidateSkill;

public class CandidateSkillDto {

    private Long id;
    private String name;
    private String proficiency; // Beginner, Intermediate, Advanced, Expert
    private Integer yearsOfExperience;

    public CandidateSkillDto() {
    }

    public CandidateSkillDto(Long id, String name, String proficiency, Integer yearsOfExperience) {
        this.id = id;
        this.name = name;
        this.proficiency = proficiency;
        this.yearsOfExperience = yearsOfExperience;
    }

    public static CandidateSkillDto fromEntity(CandidateSkill entity) {
        if (entity == null) {
            return null;
        }
        return new CandidateSkillDto(
                entity.getId(),
                entity.getName(),
                entity.getProficiency(),
                entity.getYearsOfExperience()
        );
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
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

