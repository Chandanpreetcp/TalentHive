package com.talenthive.dto.request;

import jakarta.validation.constraints.NotBlank;

public class OfferResponseRequest {

    @NotBlank(message = "Decision is required (ACCEPT or DECLINE)")
    private String decision; // ACCEPT or DECLINE

    private String declineReason;

    public OfferResponseRequest() {
    }

    public OfferResponseRequest(String decision, String declineReason) {
        this.decision = decision;
        this.declineReason = declineReason;
    }

    public String getDecision() {
        return decision;
    }

    public void setDecision(String decision) {
        this.decision = decision;
    }

    public String getDeclineReason() {
        return declineReason;
    }

    public void setDeclineReason(String declineReason) {
        this.declineReason = declineReason;
    }
}

