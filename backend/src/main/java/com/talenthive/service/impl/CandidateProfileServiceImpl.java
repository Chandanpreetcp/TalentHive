package com.talenthive.service.impl;

import com.talenthive.dto.CandidateCertificationDto;
import com.talenthive.dto.CandidateEducationDto;
import com.talenthive.dto.CandidateExperienceDto;
import com.talenthive.dto.CandidateSkillDto;
import com.talenthive.dto.request.CandidateProfileRequest;
import com.talenthive.dto.response.CandidateProfileResponse;
import com.talenthive.exception.ResourceNotFoundException;
import com.talenthive.model.*;
import com.talenthive.repository.CandidateProfileRepository;
import com.talenthive.repository.UserRepository;
import com.talenthive.service.CandidateProfileService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;

@Service
@Transactional
public class CandidateProfileServiceImpl implements CandidateProfileService {

    private final CandidateProfileRepository candidateProfileRepository;
    private final UserRepository userRepository;

    public CandidateProfileServiceImpl(CandidateProfileRepository candidateProfileRepository,
                                       UserRepository userRepository) {
        this.candidateProfileRepository = candidateProfileRepository;
        this.userRepository = userRepository;
    }

    @Override
    @Transactional(readOnly = true)
    public CandidateProfileResponse getProfileByCandidateEmail(String candidateEmail) {
        CandidateProfile profile = candidateProfileRepository.findByCandidateEmailIgnoreCase(candidateEmail)
                .orElse(null);
        if (profile == null) {
            return null;
        }
        return CandidateProfileResponse.fromEntity(profile);
    }

    @Override
    @Transactional(readOnly = true)
    public CandidateProfileResponse getProfileById(Long profileId) {
        CandidateProfile profile = candidateProfileRepository.findById(profileId)
                .orElseThrow(() -> new ResourceNotFoundException("Candidate profile not found for id: " + profileId));
        return CandidateProfileResponse.fromEntity(profile);
    }

    @Override
    public CandidateProfileResponse createOrUpdateProfile(String candidateEmail, CandidateProfileRequest request) {
        User candidate = userRepository.findByEmailIgnoreCase(candidateEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + candidateEmail));

        CandidateProfile profile = candidateProfileRepository.findByCandidateEmailIgnoreCase(candidateEmail)
                .orElseGet(() -> new CandidateProfile(candidate));

        mapRequestToProfile(profile, request);

        if (request.getPhone() != null && !request.getPhone().isBlank()) {
            candidate.setPhone(request.getPhone().trim());
            userRepository.save(candidate);
        }

        CandidateProfile saved = candidateProfileRepository.save(profile);
        return CandidateProfileResponse.fromEntity(saved);
    }

    @Override
    public CandidateProfileResponse updateProfile(String candidateEmail, CandidateProfileRequest request) {
        return createOrUpdateProfile(candidateEmail, request);
    }

    private void mapRequestToProfile(CandidateProfile profile, CandidateProfileRequest request) {
        profile.setHeadline(request.getHeadline() != null ? request.getHeadline().trim() : null);
        profile.setSummary(request.getSummary() != null ? request.getSummary().trim() : null);
        profile.setPhone(request.getPhone() != null ? request.getPhone().trim() : null);
        profile.setCity(request.getCity() != null ? request.getCity().trim() : null);
        profile.setState(request.getState() != null ? request.getState().trim() : null);
        profile.setCountry(request.getCountry() != null ? request.getCountry().trim() : null);
        profile.setPostalCode(request.getPostalCode() != null ? request.getPostalCode().trim() : null);

        if (request.getRemotePreference() != null) {
            profile.setRemotePreference(request.getRemotePreference().trim());
        }
        if (request.getOpenToRelocation() != null) {
            profile.setOpenToRelocation(request.getOpenToRelocation());
        }

        profile.setCurrentJobTitle(request.getCurrentJobTitle() != null ? request.getCurrentJobTitle().trim() : null);
        if (request.getYearsOfExperience() != null) {
            profile.setYearsOfExperience(request.getYearsOfExperience());
        }

        profile.setDesiredJobTitle(request.getDesiredJobTitle() != null ? request.getDesiredJobTitle().trim() : null);
        profile.setDesiredJobType(request.getDesiredJobType() != null ? request.getDesiredJobType().trim() : null);
        profile.setExpectedSalary(request.getExpectedSalary());
        if (request.getExpectedSalaryCurrency() != null) {
            profile.setExpectedSalaryCurrency(request.getExpectedSalaryCurrency().trim());
        }
        if (request.getExpectedSalaryPeriod() != null) {
            profile.setExpectedSalaryPeriod(request.getExpectedSalaryPeriod().trim());
        }
        if (request.getNoticePeriod() != null) {
            profile.setNoticePeriod(request.getNoticePeriod().trim());
        }

        profile.setLinkedinUrl(request.getLinkedinUrl() != null ? request.getLinkedinUrl().trim() : null);
        profile.setGithubUrl(request.getGithubUrl() != null ? request.getGithubUrl().trim() : null);
        profile.setPortfolioUrl(request.getPortfolioUrl() != null ? request.getPortfolioUrl().trim() : null);

        if (request.getResumeUrl() != null && !request.getResumeUrl().equals(profile.getResumeUrl())) {
            profile.setResumeUrl(request.getResumeUrl().trim());
            profile.setResumeFileName(request.getResumeFileName() != null ? request.getResumeFileName().trim() : "Resume.pdf");
            profile.setResumeUpdatedAt(Instant.now());
        } else if (request.getResumeFileName() != null) {
            profile.setResumeFileName(request.getResumeFileName().trim());
        }

        if (request.getIsPublic() != null) {
            profile.setPublic(request.getIsPublic());
        }

        // Synchronize Experiences
        profile.getExperiences().clear();
        if (request.getExperiences() != null) {
            int order = 0;
            for (CandidateExperienceDto expDto : request.getExperiences()) {
                if (expDto.getJobTitle() != null && !expDto.getJobTitle().isBlank()) {
                    CandidateExperience exp = new CandidateExperience(
                            profile,
                            expDto.getJobTitle().trim(),
                            expDto.getCompanyName() != null ? expDto.getCompanyName().trim() : "Company",
                            expDto.getLocation() != null ? expDto.getLocation().trim() : null,
                            expDto.getWorkplaceType() != null ? expDto.getWorkplaceType().trim() : "Hybrid",
                            expDto.getStartDate() != null ? expDto.getStartDate().trim() : null,
                            expDto.getEndDate() != null ? expDto.getEndDate().trim() : null,
                            Boolean.TRUE.equals(expDto.isCurrent()),
                            expDto.getDescription() != null ? expDto.getDescription().trim() : null,
                            order++
                    );
                    profile.addExperience(exp);
                }
            }
        }

        // Synchronize Educations
        profile.getEducations().clear();
        if (request.getEducations() != null) {
            int order = 0;
            for (CandidateEducationDto eduDto : request.getEducations()) {
                if (eduDto.getInstitution() != null && !eduDto.getInstitution().isBlank()) {
                    CandidateEducation edu = new CandidateEducation(
                            profile,
                            eduDto.getInstitution().trim(),
                            eduDto.getDegree() != null ? eduDto.getDegree().trim() : "Degree",
                            eduDto.getFieldOfStudy() != null ? eduDto.getFieldOfStudy().trim() : null,
                            eduDto.getLocation() != null ? eduDto.getLocation().trim() : null,
                            eduDto.getStartDate() != null ? eduDto.getStartDate().trim() : null,
                            eduDto.getEndDate() != null ? eduDto.getEndDate().trim() : null,
                            Boolean.TRUE.equals(eduDto.isCurrent()),
                            eduDto.getGrade() != null ? eduDto.getGrade().trim() : null,
                            order++
                    );
                    profile.addEducation(edu);
                }
            }
        }

        // Synchronize Skills
        profile.getSkills().clear();
        if (request.getSkills() != null) {
            for (CandidateSkillDto skillDto : request.getSkills()) {
                if (skillDto.getName() != null && !skillDto.getName().isBlank()) {
                    CandidateSkill skill = new CandidateSkill(
                            profile,
                            skillDto.getName().trim(),
                            skillDto.getProficiency() != null ? skillDto.getProficiency().trim() : "Intermediate",
                            skillDto.getYearsOfExperience()
                    );
                    profile.addSkill(skill);
                }
            }
        }

        // Synchronize Certifications
        profile.getCertifications().clear();
        if (request.getCertifications() != null) {
            for (CandidateCertificationDto certDto : request.getCertifications()) {
                if (certDto.getName() != null && !certDto.getName().isBlank()) {
                    CandidateCertification cert = new CandidateCertification(
                            profile,
                            certDto.getName().trim(),
                            certDto.getIssuingOrganization() != null ? certDto.getIssuingOrganization().trim() : "Organization",
                            certDto.getIssueDate() != null ? certDto.getIssueDate().trim() : null,
                            certDto.getExpirationDate() != null ? certDto.getExpirationDate().trim() : null,
                            certDto.getCredentialId() != null ? certDto.getCredentialId().trim() : null,
                            certDto.getCredentialUrl() != null ? certDto.getCredentialUrl().trim() : null
                    );
                    profile.addCertification(cert);
                }
            }
        }
    }
}
