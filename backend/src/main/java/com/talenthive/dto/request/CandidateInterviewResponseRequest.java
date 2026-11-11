package com.talenthive.dto.request;

import com.talenthive.model.CandidateInterviewStatus;
import jakarta.validation.constraints.NotNull;

public class CandidateInterviewResponseRequest {

    @NotNull(message = "Interview response status is required")
    private CandidateInterviewStatus status;

    private String responseNote;

    public CandidateInterviewResponseRequest() {
    }

    public CandidateInterviewStatus getStatus() {
        return status;
    }

    public void setStatus(CandidateInterviewStatus status) {
        this.status = status;
    }

    public String getResponseNote() {
        return responseNote;
    }

    public void setResponseNote(String responseNote) {
        this.responseNote = responseNote;
    }
}

