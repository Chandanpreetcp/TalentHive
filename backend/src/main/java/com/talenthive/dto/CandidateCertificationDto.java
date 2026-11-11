package com.talenthive.dto;

import com.talenthive.model.CandidateCertification;

public class CandidateCertificationDto {

    private Long id;
    private String name;
    private String issuingOrganization;
    private String issueDate;
    private String expirationDate;
    private String credentialId;
    private String credentialUrl;

    public CandidateCertificationDto() {
    }

    public CandidateCertificationDto(Long id, String name, String issuingOrganization,
                                     String issueDate, String expirationDate,
                                     String credentialId, String credentialUrl) {
        this.id = id;
        this.name = name;
        this.issuingOrganization = issuingOrganization;
        this.issueDate = issueDate;
        this.expirationDate = expirationDate;
        this.credentialId = credentialId;
        this.credentialUrl = credentialUrl;
    }

    public static CandidateCertificationDto fromEntity(CandidateCertification entity) {
        if (entity == null) {
            return null;
        }
        return new CandidateCertificationDto(
                entity.getId(),
                entity.getName(),
                entity.getIssuingOrganization(),
                entity.getIssueDate(),
                entity.getExpirationDate(),
                entity.getCredentialId(),
                entity.getCredentialUrl()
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

    public String getIssuingOrganization() {
        return issuingOrganization;
    }

    public void setIssuingOrganization(String issuingOrganization) {
        this.issuingOrganization = issuingOrganization;
    }

    public String getIssueDate() {
        return issueDate;
    }

    public void setIssueDate(String issueDate) {
        this.issueDate = issueDate;
    }

    public String getExpirationDate() {
        return expirationDate;
    }

    public void setExpirationDate(String expirationDate) {
        this.expirationDate = expirationDate;
    }

    public String getCredentialId() {
        return credentialId;
    }

    public void setCredentialId(String credentialId) {
        this.credentialId = credentialId;
    }

    public String getCredentialUrl() {
        return credentialUrl;
    }

    public void setCredentialUrl(String credentialUrl) {
        this.credentialUrl = credentialUrl;
    }
}

