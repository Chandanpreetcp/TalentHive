package com.talenthive.dto.request;

import jakarta.validation.constraints.NotBlank;

public class JobModerationRequest {

    @NotBlank(message = "Moderation action is required (APPROVE, FLAG, SUSPEND, REJECT)")
    private String action;

    private String notes;

    public JobModerationRequest() {
    }

    public JobModerationRequest(String action, String notes) {
        this.action = action;
        this.notes = notes;
    }

    public String getAction() {
        return action;
    }

    public void setAction(String action) {
        this.action = action;
    }

    public String getNotes() {
        return notes;
    }

    public void setNotes(String notes) {
        this.notes = notes;
    }
}

