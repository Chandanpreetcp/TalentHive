package com.talenthive.dto.request;

import com.talenthive.model.InterviewType;
import jakarta.validation.constraints.NotNull;
import java.time.Instant;

public class ScheduleInterviewRequest {

    @NotNull(message = "Interview scheduled time is required")
    private Instant interviewScheduledAt;

    @NotNull(message = "Interview type is required")
    private InterviewType interviewType;

    private String meetingLink;
    private String interviewerName;
    private String interviewNotes;

    public ScheduleInterviewRequest() {
    }

    public Instant getInterviewScheduledAt() {
        return interviewScheduledAt;
    }

    public void setInterviewScheduledAt(Instant interviewScheduledAt) {
        this.interviewScheduledAt = interviewScheduledAt;
    }

    public InterviewType getInterviewType() {
        return interviewType;
    }

    public void setInterviewType(InterviewType interviewType) {
        this.interviewType = interviewType;
    }

    public String getMeetingLink() {
        return meetingLink;
    }

    public void setMeetingLink(String meetingLink) {
        this.meetingLink = meetingLink;
    }

    public String getInterviewerName() {
        return interviewerName;
    }

    public void setInterviewerName(String interviewerName) {
        this.interviewerName = interviewerName;
    }

    public String getInterviewNotes() {
        return interviewNotes;
    }

    public void setInterviewNotes(String interviewNotes) {
        this.interviewNotes = interviewNotes;
    }
}

