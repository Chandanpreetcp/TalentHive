package com.talenthive.dto.request;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

public class OfferExtendRequest {

    @NotNull(message = "Offer salary is required")
    @Positive(message = "Offer salary must be a positive number")
    private Long offerSalary;

    private String offerCurrency = "INR";

    private String offerJoiningDate;

    private String offerLetterUrl;

    private String offerNotes;

    public OfferExtendRequest() {
    }

    public OfferExtendRequest(Long offerSalary, String offerCurrency, String offerJoiningDate, String offerLetterUrl, String offerNotes) {
        this.offerSalary = offerSalary;
        this.offerCurrency = offerCurrency != null ? offerCurrency : "INR";
        this.offerJoiningDate = offerJoiningDate;
        this.offerLetterUrl = offerLetterUrl;
        this.offerNotes = offerNotes;
    }

    public Long getOfferSalary() {
        return offerSalary;
    }

    public void setOfferSalary(Long offerSalary) {
        this.offerSalary = offerSalary;
    }

    public String getOfferCurrency() {
        return offerCurrency;
    }

    public void setOfferCurrency(String offerCurrency) {
        this.offerCurrency = offerCurrency;
    }

    public String getOfferJoiningDate() {
        return offerJoiningDate;
    }

    public void setOfferJoiningDate(String offerJoiningDate) {
        this.offerJoiningDate = offerJoiningDate;
    }

    public String getOfferLetterUrl() {
        return offerLetterUrl;
    }

    public void setOfferLetterUrl(String offerLetterUrl) {
        this.offerLetterUrl = offerLetterUrl;
    }

    public String getOfferNotes() {
        return offerNotes;
    }

    public void setOfferNotes(String offerNotes) {
        this.offerNotes = offerNotes;
    }
}

