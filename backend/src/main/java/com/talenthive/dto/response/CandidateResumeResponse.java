package com.talenthive.dto.response;

import com.talenthive.model.CandidateResume;
import java.time.Instant;

public class CandidateResumeResponse {

    private Long id;
    private Long candidateId;
    private String title;
    private String fileName;
    private String fileUrl;
    private Long fileSizeBytes;
    private String fileType;
    private boolean isDefault;
    private Instant uploadedAt;
    private Instant updatedAt;

    public CandidateResumeResponse() {
    }

    public static CandidateResumeResponse fromEntity(CandidateResume resume) {
        CandidateResumeResponse res = new CandidateResumeResponse();
        res.setId(resume.getId());
        if (resume.getCandidate() != null) {
            res.setCandidateId(resume.getCandidate().getId());
        }
        res.setTitle(resume.getTitle());
        res.setFileName(resume.getFileName());
        res.setFileUrl(resume.getFileUrl());
        res.setFileSizeBytes(resume.getFileSizeBytes());
        res.setFileType(resume.getFileType());
        res.setDefault(resume.isDefault());
        res.setUploadedAt(resume.getUploadedAt());
        res.setUpdatedAt(resume.getUpdatedAt());
        return res;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getCandidateId() {
        return candidateId;
    }

    public void setCandidateId(Long candidateId) {
        this.candidateId = candidateId;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getFileName() {
        return fileName;
    }

    public void setFileName(String fileName) {
        this.fileName = fileName;
    }

    public String getFileUrl() {
        return fileUrl;
    }

    public void setFileUrl(String fileUrl) {
        this.fileUrl = fileUrl;
    }

    public Long getFileSizeBytes() {
        return fileSizeBytes;
    }

    public void setFileSizeBytes(Long fileSizeBytes) {
        this.fileSizeBytes = fileSizeBytes;
    }

    public String getFileType() {
        return fileType;
    }

    public void setFileType(String fileType) {
        this.fileType = fileType;
    }

    public boolean isDefault() {
        return isDefault;
    }

    public void setDefault(boolean aDefault) {
        isDefault = aDefault;
    }

    public Instant getUploadedAt() {
        return uploadedAt;
    }

    public void setUploadedAt(Instant uploadedAt) {
        this.uploadedAt = uploadedAt;
    }

    public Instant getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(Instant updatedAt) {
        this.updatedAt = updatedAt;
    }
}

