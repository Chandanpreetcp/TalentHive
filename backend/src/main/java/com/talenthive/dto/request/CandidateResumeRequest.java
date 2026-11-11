package com.talenthive.dto.request;

import jakarta.validation.constraints.NotBlank;

public class CandidateResumeRequest {

    @NotBlank(message = "Resume title is required")
    private String title;

    @NotBlank(message = "File name is required")
    private String fileName;

    private String fileUrl;
    private Long fileSizeBytes;
    private String fileType = "application/pdf";
    private boolean isDefault = false;

    public CandidateResumeRequest() {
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
}

