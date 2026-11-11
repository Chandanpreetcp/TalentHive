package com.talenthive.dto.response;

import com.talenthive.model.CompanyProfile;

import java.time.Instant;

public class CompanyProfileResponse {

    private Long id;
    private Long employerId;
    private String employerEmail;
    private String companyName;
    private String logoUrl;
    private String industry;
    private String companySize;
    private String description;
    private String officeLocation;
    private String website;
    private String contactEmail;
    private String contactPhone;
    private String verificationStatus;
    private String verificationNotes;
    private Instant verifiedAt;
    private String verifiedBy;
    private String taxId;
    private Instant createdAt;
    private Instant updatedAt;

    public CompanyProfileResponse() {
    }

    public CompanyProfileResponse(Long id, Long employerId, String employerEmail, String companyName,
                                  String logoUrl, String industry, String companySize, String description,
                                  String officeLocation, String website, String contactEmail,
                                  String contactPhone, Instant createdAt, Instant updatedAt) {
        this.id = id;
        this.employerId = employerId;
        this.employerEmail = employerEmail;
        this.companyName = companyName;
        this.logoUrl = logoUrl;
        this.industry = industry;
        this.companySize = companySize;
        this.description = description;
        this.officeLocation = officeLocation;
        this.website = website;
        this.contactEmail = contactEmail;
        this.contactPhone = contactPhone;
        this.createdAt = createdAt;
        this.updatedAt = updatedAt;
    }

    public static CompanyProfileResponse fromEntity(CompanyProfile entity) {
        if (entity == null) {
            return null;
        }
        CompanyProfileResponse res = new CompanyProfileResponse(
                entity.getId(),
                entity.getEmployer() != null ? entity.getEmployer().getId() : null,
                entity.getEmployer() != null ? entity.getEmployer().getEmail() : null,
                entity.getCompanyName(),
                entity.getLogoUrl(),
                entity.getIndustry(),
                entity.getCompanySize(),
                entity.getDescription(),
                entity.getOfficeLocation(),
                entity.getWebsite(),
                entity.getContactEmail(),
                entity.getContactPhone(),
                entity.getCreatedAt(),
                entity.getUpdatedAt()
        );
        res.setVerificationStatus(entity.getVerificationStatus());
        res.setVerificationNotes(entity.getVerificationNotes());
        res.setVerifiedAt(entity.getVerifiedAt());
        res.setVerifiedBy(entity.getVerifiedBy());
        res.setTaxId(entity.getTaxId());
        return res;
    }

    // Getters and Setters
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getEmployerId() {
        return employerId;
    }

    public void setEmployerId(Long employerId) {
        this.employerId = employerId;
    }

    public String getEmployerEmail() {
        return employerEmail;
    }

    public void setEmployerEmail(String employerEmail) {
        this.employerEmail = employerEmail;
    }

    public String getCompanyName() {
        return companyName;
    }

    public void setCompanyName(String companyName) {
        this.companyName = companyName;
    }

    public String getLogoUrl() {
        return logoUrl;
    }

    public void setLogoUrl(String logoUrl) {
        this.logoUrl = logoUrl;
    }

    public String getIndustry() {
        return industry;
    }

    public void setIndustry(String industry) {
        this.industry = industry;
    }

    public String getCompanySize() {
        return companySize;
    }

    public void setCompanySize(String companySize) {
        this.companySize = companySize;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public String getOfficeLocation() {
        return officeLocation;
    }

    public void setOfficeLocation(String officeLocation) {
        this.officeLocation = officeLocation;
    }

    public String getWebsite() {
        return website;
    }

    public void setWebsite(String website) {
        this.website = website;
    }

    public String getContactEmail() {
        return contactEmail;
    }

    public void setContactEmail(String contactEmail) {
        this.contactEmail = contactEmail;
    }

    public String getContactPhone() {
        return contactPhone;
    }

    public void setContactPhone(String contactPhone) {
        this.contactPhone = contactPhone;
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

    public String getVerificationStatus() {
        return verificationStatus;
    }

    public void setVerificationStatus(String verificationStatus) {
        this.verificationStatus = verificationStatus;
    }

    public String getVerificationNotes() {
        return verificationNotes;
    }

    public void setVerificationNotes(String verificationNotes) {
        this.verificationNotes = verificationNotes;
    }

    public Instant getVerifiedAt() {
        return verifiedAt;
    }

    public void setVerifiedAt(Instant verifiedAt) {
        this.verifiedAt = verifiedAt;
    }

    public String getVerifiedBy() {
        return verifiedBy;
    }

    public void setVerifiedBy(String verifiedBy) {
        this.verifiedBy = verifiedBy;
    }

    public String getTaxId() {
        return taxId;
    }

    public void setTaxId(String taxId) {
        this.taxId = taxId;
    }
}
