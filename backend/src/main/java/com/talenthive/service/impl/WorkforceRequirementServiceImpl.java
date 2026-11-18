package com.talenthive.service.impl;

import com.talenthive.dto.request.WorkforceRequirementRequest;
import com.talenthive.dto.response.WorkforceRequirementResponse;
import com.talenthive.exception.ResourceNotFoundException;
import com.talenthive.model.CompanyProfile;
import com.talenthive.model.RequirementStatus;
import com.talenthive.model.Role;
import com.talenthive.model.User;
import com.talenthive.model.WorkforceRequirement;
import com.talenthive.repository.CompanyProfileRepository;
import com.talenthive.repository.UserRepository;
import com.talenthive.repository.WorkforceRequirementRepository;
import com.talenthive.service.WorkforceRequirementService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class WorkforceRequirementServiceImpl implements WorkforceRequirementService {

    private static final Logger log = LoggerFactory.getLogger(WorkforceRequirementServiceImpl.class);

    private final WorkforceRequirementRepository requirementRepository;
    private final CompanyProfileRepository companyProfileRepository;
    private final UserRepository userRepository;

    public WorkforceRequirementServiceImpl(WorkforceRequirementRepository requirementRepository,
                                          CompanyProfileRepository companyProfileRepository,
                                          UserRepository userRepository) {
        this.requirementRepository = requirementRepository;
        this.companyProfileRepository = companyProfileRepository;
        this.userRepository = userRepository;
    }

    private CompanyProfile resolveCompanyProfile(String employerEmail, boolean requireExists) {
        String normalizedEmail = employerEmail.trim().toLowerCase();
        User employer = userRepository.findByEmailIgnoreCase(normalizedEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + normalizedEmail));

        if (employer.getRole() != Role.EMPLOYER && employer.getRole() != Role.ADMIN) {
            log.error("Access denied: User '{}' with role {} attempted workforce requirement operation",
                    normalizedEmail, employer.getRole());
            throw new AccessDeniedException("Only employers can manage workforce requirements");
        }

        CompanyProfile profile = companyProfileRepository.findByEmployerEmailIgnoreCase(normalizedEmail)
                .or(() -> companyProfileRepository.findByEmployer(employer))
                .or(() -> employer.getRole() == Role.ADMIN
                        ? companyProfileRepository.findAll().stream().filter(cp -> "TalentHive".equalsIgnoreCase(cp.getCompanyName())).findFirst()
                        : java.util.Optional.empty())
                .orElse(null);

        if (profile == null && (requireExists || employer.getRole() == Role.ADMIN)) {
            log.info("Company profile missing for user '{}', auto-provisioning baseline profile", normalizedEmail);
            String companyName = employer.getRole() == Role.ADMIN
                    ? "TalentHive"
                    : ((employer.getFirstName() != null && !employer.getFirstName().isBlank())
                        ? employer.getFirstName() + "'s Company"
                        : "My Enterprise");
            String description = employer.getRole() == Role.ADMIN
                    ? "TalentHive official recruitment and talent operations platform."
                    : "Forward-thinking organization hiring top talent on TalentHive.";
            profile = new CompanyProfile(
                    employer,
                    companyName,
                    null,
                    "Technology & Business Services",
                    employer.getRole() == Role.ADMIN ? "1000+ employees" : "11-50 employees",
                    description,
                    "Remote / Global",
                    "https://talenthive.com",
                    employer.getEmail(),
                    employer.getPhone()
            );
            profile = companyProfileRepository.save(profile);
            log.info("Auto-provisioned initial company profile for user '{}': '{}'", normalizedEmail, companyName);
        } else if (profile != null && employer.getRole() == Role.ADMIN && profile.getEmployer() != null && !profile.getEmployer().getId().equals(employer.getId())) {
            profile.setEmployer(employer);
            profile = companyProfileRepository.save(profile);
        }

        return profile;
    }

    @Override
    @Transactional(readOnly = true)
    public List<WorkforceRequirementResponse> getRequirements(String employerEmail) {
        CompanyProfile companyProfile = resolveCompanyProfile(employerEmail, false);
        if (companyProfile == null) {
            return List.of();
        }

        log.info("Fetching active workforce requirements for company '{}' (ID: {})",
                companyProfile.getCompanyName(), companyProfile.getId());

        return requirementRepository.findByCompanyProfileIdAndDeletedFalseOrderByUpdatedAtDesc(companyProfile.getId())
                .stream()
                .map(WorkforceRequirementResponse::fromEntity)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<WorkforceRequirementResponse> getTrashRequirements(String employerEmail) {
        CompanyProfile companyProfile = resolveCompanyProfile(employerEmail, false);
        if (companyProfile == null) {
            return List.of();
        }

        log.info("Fetching soft-deleted workforce requirements for company '{}' (ID: {})",
                companyProfile.getCompanyName(), companyProfile.getId());

        return requirementRepository.findByCompanyProfileIdAndDeletedTrueOrderByDeletedAtDesc(companyProfile.getId())
                .stream()
                .map(WorkforceRequirementResponse::fromEntity)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public WorkforceRequirementResponse getRequirementById(String employerEmail, Long requirementId) {
        CompanyProfile companyProfile = resolveCompanyProfile(employerEmail, true);

        WorkforceRequirement requirement = requirementRepository
                .findByIdAndCompanyProfileIdAndDeletedFalse(requirementId, companyProfile.getId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Workforce requirement not found with id: " + requirementId));

        return WorkforceRequirementResponse.fromEntity(requirement);
    }

    @Override
    @Transactional
    public WorkforceRequirementResponse createRequirement(String employerEmail, WorkforceRequirementRequest request) {
        CompanyProfile companyProfile = resolveCompanyProfile(employerEmail, true);

        RequirementStatus status = request.getStatus() != null ? request.getStatus() : RequirementStatus.DRAFT;

        log.info("Creating workforce requirement '{}' for company '{}' with status {}",
                request.getTitle(), companyProfile.getCompanyName(), status);

        WorkforceRequirement requirement = new WorkforceRequirement(
                companyProfile,
                request.getTitle().trim(),
                request.getOpportunityType().trim(),
                request.getDepartment().trim(),
                request.getJobRole().trim(),
                request.getOpenings(),
                request.getJobDescription().trim(),
                status
        );

        if (request.getSalary() != null && !request.getSalary().isBlank()) {
            requirement.setSalary(request.getSalary().trim());
        } else {
            requirement.setSalary(null);
        }

        if (companyProfile.getEmployer() != null && companyProfile.getEmployer().getRole() == Role.ADMIN) {
            // Admin requirements are always native TalentHive listings
            requirement.setHiringType(com.talenthive.model.HiringType.HIRE_WITH_TALENTHIVE);
            requirement.setPostingTarget(com.talenthive.model.PostingTarget.DIRECT_CANDIDATES);
            requirement.setExternalApplyUrl(null);
            if (request.getClientCompanyName() != null && !request.getClientCompanyName().isBlank()) {
                requirement.setClientCompanyName(request.getClientCompanyName().trim());
            }
            if (request.getSourceRequirementId() != null) {
                requirement.setSourceRequirementId(request.getSourceRequirementId());
            }
        } else {
            if (request.getPostingTarget() != null) {
                requirement.setPostingTarget(request.getPostingTarget());
            } else {
                requirement.setPostingTarget(com.talenthive.model.PostingTarget.DIRECT_CANDIDATES);
            }

            if (request.getHiringType() != null) {
                requirement.setHiringType(request.getHiringType());
            } else if (requirement.getPostingTarget() == com.talenthive.model.PostingTarget.FOR_TALENTHIVE) {
                requirement.setHiringType(com.talenthive.model.HiringType.THRU_TALENTHIVE);
            }

            if (request.getExternalApplyUrl() != null && !request.getExternalApplyUrl().isBlank()) {
                requirement.setExternalApplyUrl(request.getExternalApplyUrl().trim());
            }
        }

        WorkforceRequirement saved = requirementRepository.save(requirement);
        log.info("Workforce requirement created successfully with id: {}", saved.getId());
        return WorkforceRequirementResponse.fromEntity(saved);
    }

    @Override
    @Transactional
    public WorkforceRequirementResponse updateRequirement(String employerEmail, Long requirementId,
                                                          WorkforceRequirementRequest request) {
        CompanyProfile companyProfile = resolveCompanyProfile(employerEmail, true);

        WorkforceRequirement requirement = requirementRepository
                .findByIdAndCompanyProfileIdAndDeletedFalse(requirementId, companyProfile.getId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Workforce requirement not found with id: " + requirementId));

        log.info("Updating workforce requirement '{}' (ID: {}) for company '{}'",
                requirement.getTitle(), requirementId, companyProfile.getCompanyName());

        requirement.setTitle(request.getTitle().trim());
        requirement.setOpportunityType(request.getOpportunityType().trim());
        requirement.setDepartment(request.getDepartment().trim());
        requirement.setJobRole(request.getJobRole().trim());
        requirement.setOpenings(request.getOpenings());
        requirement.setJobDescription(request.getJobDescription().trim());

        if (request.getSalary() != null && !request.getSalary().isBlank()) {
            requirement.setSalary(request.getSalary().trim());
        } else {
            requirement.setSalary(null);
        }

        if (companyProfile.getEmployer() != null && companyProfile.getEmployer().getRole() == Role.ADMIN) {
            requirement.setHiringType(com.talenthive.model.HiringType.HIRE_WITH_TALENTHIVE);
            requirement.setPostingTarget(com.talenthive.model.PostingTarget.DIRECT_CANDIDATES);
            requirement.setExternalApplyUrl(null);
            if (request.getClientCompanyName() != null) {
                requirement.setClientCompanyName(request.getClientCompanyName().trim());
            }
        } else {
            if (request.getPostingTarget() != null) {
                requirement.setPostingTarget(request.getPostingTarget());
            }
            if (request.getHiringType() != null) {
                requirement.setHiringType(request.getHiringType());
            }
            if (request.getExternalApplyUrl() != null) {
                requirement.setExternalApplyUrl(request.getExternalApplyUrl().trim());
            }
        }

        if (request.getStatus() != null) {
            requirement.setStatus(request.getStatus());
            if (request.getStatus() == RequirementStatus.POSTED && requirement.getPostedAt() == null) {
                requirement.setPostedAt(Instant.now());
            }
        }

        WorkforceRequirement updated = requirementRepository.save(requirement);
        return WorkforceRequirementResponse.fromEntity(updated);
    }

    @Override
    @Transactional
    public WorkforceRequirementResponse postRequirement(String employerEmail, Long requirementId) {
        CompanyProfile companyProfile = resolveCompanyProfile(employerEmail, true);

        WorkforceRequirement requirement = requirementRepository
                .findByIdAndCompanyProfileIdAndDeletedFalse(requirementId, companyProfile.getId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Workforce requirement not found with id: " + requirementId));

        log.info("Posting workforce requirement draft '{}' (ID: {}) for company '{}'",
                requirement.getTitle(), requirementId, companyProfile.getCompanyName());

        requirement.setStatus(RequirementStatus.POSTED);
        requirement.setPostedAt(Instant.now());

        WorkforceRequirement posted = requirementRepository.save(requirement);
        return WorkforceRequirementResponse.fromEntity(posted);
    }

    @Override
    @Transactional
    public void deleteRequirement(String employerEmail, Long requirementId) {
        CompanyProfile companyProfile = resolveCompanyProfile(employerEmail, true);

        WorkforceRequirement requirement = requirementRepository
                .findByIdAndCompanyProfileIdAndDeletedFalse(requirementId, companyProfile.getId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Workforce requirement not found with id: " + requirementId));

        log.info("Soft-deleting workforce requirement '{}' (ID: {}) for company '{}'",
                requirement.getTitle(), requirementId, companyProfile.getCompanyName());

        requirement.setDeleted(true);
        requirement.setDeletedAt(Instant.now());
        requirementRepository.save(requirement);
    }

    @Override
    @Transactional
    public WorkforceRequirementResponse restoreRequirement(String employerEmail, Long requirementId) {
        CompanyProfile companyProfile = resolveCompanyProfile(employerEmail, true);

        WorkforceRequirement requirement = requirementRepository
                .findByIdAndCompanyProfileId(requirementId, companyProfile.getId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Workforce requirement not found with id: " + requirementId));

        if (!requirement.isDeleted()) {
            log.info("Workforce requirement '{}' (ID: {}) is not deleted, returning directly",
                    requirement.getTitle(), requirementId);
            return WorkforceRequirementResponse.fromEntity(requirement);
        }

        log.info("Restoring soft-deleted workforce requirement '{}' (ID: {}) for company '{}'",
                requirement.getTitle(), requirementId, companyProfile.getCompanyName());

        requirement.setDeleted(false);
        requirement.setDeletedAt(null);
        WorkforceRequirement restored = requirementRepository.save(requirement);
        return WorkforceRequirementResponse.fromEntity(restored);
    }
}
