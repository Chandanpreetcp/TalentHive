package com.talenthive.dto.request;

import jakarta.validation.constraints.NotBlank;

public class DisputeReportRequest {

    @NotBlank(message = "Target type is required")
    private String targetType; // JOB_POSTING, EMPLOYER, CANDIDATE, ABUSE

    private Long targetId;

    private String targetTitle;

    @NotBlank(message = "Reason is required")
    private String reason; // SPAM_OR_SCAM, MISLEADING_INFO, INAPPROPRIATE_CONTENT, DISCRIMINATION, OTHER

    private String description;

    public DisputeReportRequest() {
    }

    public DisputeReportRequest(String targetType, Long targetId, String targetTitle, String reason, String description) {
        this.targetType = targetType;
        this.targetId = targetId;
        this.targetTitle = targetTitle;
        this.reason = reason;
        this.description = description;
    }

    public String getTargetType() {
        return targetType;
    }

    public void setTargetType(String targetType) {
        this.targetType = targetType;
    }

    public Long getTargetId() {
        return targetId;
    }

    public void setTargetId(Long targetId) {
        this.targetId = targetId;
    }

    public String getTargetTitle() {
        return targetTitle;
    }

    public void setTargetTitle(String targetTitle) {
        this.targetTitle = targetTitle;
    }

    public String getReason() {
        return reason;
    }

    public void setReason(String reason) {
        this.reason = reason;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }
}

