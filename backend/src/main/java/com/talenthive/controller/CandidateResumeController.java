package com.talenthive.controller;

import com.talenthive.dto.request.CandidateResumeRequest;
import com.talenthive.dto.response.ApiResponse;
import com.talenthive.dto.response.CandidateResumeResponse;
import com.talenthive.model.CandidateResume;
import com.talenthive.service.CandidateResumeService;
import jakarta.validation.Valid;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/candidate/resumes")
public class CandidateResumeController {

    private final CandidateResumeService resumeService;

    public CandidateResumeController(CandidateResumeService resumeService) {
        this.resumeService = resumeService;
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('CANDIDATE', 'ADMIN')")
    public ResponseEntity<ApiResponse<List<CandidateResumeResponse>>> getResumes(Authentication authentication) {
        List<CandidateResumeResponse> list = resumeService.getCandidateResumes(authentication.getName());
        return ResponseEntity.ok(ApiResponse.success("Resumes retrieved successfully", list));
    }

    @PostMapping(value = "/upload", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasAnyRole('CANDIDATE', 'ADMIN')")
    public ResponseEntity<ApiResponse<CandidateResumeResponse>> uploadResume(
            Authentication authentication,
            @RequestParam("file") MultipartFile file,
            @RequestParam(value = "title", required = false) String title,
            @RequestParam(value = "isDefault", defaultValue = "false") boolean isDefault) {
        CandidateResumeResponse response = resumeService.uploadResumeFile(authentication.getName(), file, title, isDefault);
        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(ApiResponse.success("Resume uploaded successfully from local file", response));
    }

    @GetMapping("/download/{id}")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<Resource> downloadResume(
            Authentication authentication,
            @PathVariable Long id) {
        Resource resource = resumeService.loadResumeFile(id, authentication.getName());
        CandidateResume resume = resumeService.getResumeEntity(id, authentication.getName());

        String contentType = resume.getFileType() != null ? resume.getFileType() : "application/pdf";

        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(contentType))
                .header(HttpHeaders.CONTENT_DISPOSITION, "inline; filename=\"" + resume.getFileName() + "\"")
                .body(resource);
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('CANDIDATE', 'ADMIN')")
    public ResponseEntity<ApiResponse<CandidateResumeResponse>> addResume(
            Authentication authentication,
            @Valid @RequestBody CandidateResumeRequest request) {
        CandidateResumeResponse response = resumeService.addResume(authentication.getName(), request);
        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(ApiResponse.success("Resume added successfully", response));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('CANDIDATE', 'ADMIN')")
    public ResponseEntity<ApiResponse<CandidateResumeResponse>> updateResume(
            Authentication authentication,
            @PathVariable Long id,
            @Valid @RequestBody CandidateResumeRequest request) {
        CandidateResumeResponse response = resumeService.updateResume(id, authentication.getName(), request);
        return ResponseEntity.ok(ApiResponse.success("Resume updated successfully", response));
    }

    @PutMapping("/{id}/default")
    @PreAuthorize("hasAnyRole('CANDIDATE', 'ADMIN')")
    public ResponseEntity<ApiResponse<CandidateResumeResponse>> setDefaultResume(
            Authentication authentication,
            @PathVariable Long id) {
        CandidateResumeResponse response = resumeService.setDefaultResume(id, authentication.getName());
        return ResponseEntity.ok(ApiResponse.success("Default resume updated successfully", response));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('CANDIDATE', 'ADMIN')")
    public ResponseEntity<ApiResponse<Void>> deleteResume(
            Authentication authentication,
            @PathVariable Long id) {
        resumeService.deleteResume(id, authentication.getName());
        return ResponseEntity.ok(ApiResponse.success("Resume deleted successfully", null));
    }
}
