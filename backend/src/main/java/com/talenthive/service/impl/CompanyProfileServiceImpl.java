package com.talenthive.service.impl;

import com.talenthive.dto.request.CompanyProfileRequest;
import com.talenthive.dto.response.CompanyProfileResponse;
import com.talenthive.exception.ResourceNotFoundException;
import com.talenthive.exception.UserAlreadyExistsException;
import com.talenthive.model.CompanyProfile;
import com.talenthive.model.Role;
import com.talenthive.model.User;
import com.talenthive.repository.CompanyProfileRepository;
import com.talenthive.repository.UserRepository;
import com.talenthive.service.CompanyProfileService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class CompanyProfileServiceImpl implements CompanyProfileService {

    private static final Logger log = LoggerFactory.getLogger(CompanyProfileServiceImpl.class);

    private final CompanyProfileRepository companyProfileRepository;
    private final UserRepository userRepository;

    public CompanyProfileServiceImpl(CompanyProfileRepository companyProfileRepository,
                                     UserRepository userRepository) {
        this.companyProfileRepository = companyProfileRepository;
        this.userRepository = userRepository;
    }

    @Override
    @Transactional(readOnly = true)
    public CompanyProfileResponse getProfileByEmployerEmail(String employerEmail) {
        String normalizedEmail = employerEmail.trim().toLowerCase();
        log.info("Fetching company profile for employer: '{}'", normalizedEmail);

        CompanyProfile profile = companyProfileRepository.findByEmployerEmailIgnoreCase(normalizedEmail)
                .orElse(null);

        if (profile == null) {
            User user = userRepository.findByEmailIgnoreCase(normalizedEmail).orElse(null);
            if (user != null && user.getRole() == Role.ADMIN) {
                profile = companyProfileRepository.findAll().stream()
                        .filter(cp -> "TalentHive".equalsIgnoreCase(cp.getCompanyName()))
                        .findFirst()
                        .orElse(null);
                if (profile == null) {
                    profile = new CompanyProfile(
                            user,
                            "TalentHive",
                            null,
                            "Technology & Human Capital",
                            "1000+ employees",
                            "Official talent acquisition platform connecting high-growth enterprises with vetted talent.",
                            "Remote / Global",
                            "https://talenthive.com",
                            user.getEmail(),
                            user.getPhone()
                    );
                    profile = companyProfileRepository.save(profile);
                    log.info("Auto-provisioned TalentHive company profile for administrator: '{}'", normalizedEmail);
                } else if (profile.getEmployer() != null && !profile.getEmployer().getId().equals(user.getId())) {
                    profile.setEmployer(user);
                    profile = companyProfileRepository.save(profile);
                }
            } else {
                log.info("No company profile found for employer '{}' (profile has not been created yet)", normalizedEmail);
                return null;
            }
        }

        return CompanyProfileResponse.fromEntity(profile);
    }

    @Override
    @Transactional
    public CompanyProfileResponse createProfile(String employerEmail, CompanyProfileRequest request) {
        String normalizedEmail = employerEmail.trim().toLowerCase();
        log.info("Creating company profile for employer '{}': '{}'", normalizedEmail, request.getCompanyName());

        User employer = userRepository.findByEmailIgnoreCase(normalizedEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + normalizedEmail));

        if (employer.getRole() != Role.EMPLOYER && employer.getRole() != Role.ADMIN) {
            log.error("Access denied: User '{}' with role {} attempted to create company profile", normalizedEmail, employer.getRole());
            throw new AccessDeniedException("Only employers can create a company profile");
        }

        if (companyProfileRepository.existsByEmployer(employer)) {
            log.error("Company profile creation conflict: Profile already exists for employer '{}'", normalizedEmail);
            throw new UserAlreadyExistsException("A company profile already exists for this employer. Use PUT to update.");
        }

        String resolvedCompanyName = employer.getRole() == Role.ADMIN
                ? "TalentHive"
                : request.getCompanyName().trim();

        CompanyProfile profile = new CompanyProfile(
                employer,
                resolvedCompanyName,
                request.getLogoUrl() != null ? request.getLogoUrl().trim() : null,
                request.getIndustry().trim(),
                request.getCompanySize().trim(),
                request.getDescription() != null ? request.getDescription().trim() : null,
                request.getOfficeLocation().trim(),
                request.getWebsite() != null ? request.getWebsite().trim() : null,
                request.getContactEmail() != null ? request.getContactEmail().trim().toLowerCase() : null,
                request.getContactPhone() != null ? request.getContactPhone().trim() : null
        );

        CompanyProfile saved = companyProfileRepository.save(profile);
        log.info("Company profile created successfully with ID: {}", saved.getId());

        return CompanyProfileResponse.fromEntity(saved);
    }

    @Override
    @Transactional
    public CompanyProfileResponse updateProfile(String employerEmail, CompanyProfileRequest request) {
        String normalizedEmail = employerEmail.trim().toLowerCase();
        log.info("Updating company profile for employer '{}': '{}'", normalizedEmail, request.getCompanyName());

        User employer = userRepository.findByEmailIgnoreCase(normalizedEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + normalizedEmail));

        if (employer.getRole() != Role.EMPLOYER && employer.getRole() != Role.ADMIN) {
            log.error("Access denied: User '{}' with role {} attempted to update company profile", normalizedEmail, employer.getRole());
            throw new AccessDeniedException("Only employers can update a company profile");
        }

        CompanyProfile profile = companyProfileRepository.findByEmployer(employer)
                .orElseGet(() -> new CompanyProfile(employer, "", null, "", "", null, "", null, null, null));

        String resolvedCompanyName = employer.getRole() == Role.ADMIN
                ? "TalentHive"
                : request.getCompanyName().trim();
        profile.setCompanyName(resolvedCompanyName);
        profile.setLogoUrl(request.getLogoUrl() != null ? request.getLogoUrl().trim() : null);
        profile.setIndustry(request.getIndustry().trim());
        profile.setCompanySize(request.getCompanySize().trim());
        profile.setDescription(request.getDescription() != null ? request.getDescription().trim() : null);
        profile.setOfficeLocation(request.getOfficeLocation().trim());
        profile.setWebsite(request.getWebsite() != null ? request.getWebsite().trim() : null);
        profile.setContactEmail(request.getContactEmail() != null ? request.getContactEmail().trim().toLowerCase() : null);
        profile.setContactPhone(request.getContactPhone() != null ? request.getContactPhone().trim() : null);

        CompanyProfile updated = companyProfileRepository.save(profile);
        log.info("Company profile updated successfully for ID: {}", updated.getId());

        return CompanyProfileResponse.fromEntity(updated);
    }
}
