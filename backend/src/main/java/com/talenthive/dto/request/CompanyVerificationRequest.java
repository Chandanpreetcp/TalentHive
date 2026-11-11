package com.talenthive.dto.request;

import jakarta.validation.constraints.NotBlank;

public class CompanyVerificationRequest {

    @NotBlank(message = "Status is required (VERIFIED, REJECTED, FLAGGED, PENDING)")
    private String status;

    private String notes;

    public CompanyVerificationRequest() {
    }

    public CompanyVerificationRequest(String status, String notes) {
        this.status = status;
        this.notes = notes;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public String getNotes() {
        return notes;
    }

    public void setNotes(String notes) {
        this.notes = notes;
    }
}

