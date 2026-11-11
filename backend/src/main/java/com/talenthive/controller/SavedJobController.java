package com.talenthive.controller;

import com.talenthive.dto.request.SaveJobRequest;
import com.talenthive.dto.response.ApiResponse;
import com.talenthive.dto.response.SavedJobResponse;
import com.talenthive.service.SavedJobService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/jobs/saved")
public class SavedJobController {

    private final SavedJobService savedJobService;

    public SavedJobController(SavedJobService savedJobService) {
        this.savedJobService = savedJobService;
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('CANDIDATE', 'ADMIN')")
    public ResponseEntity<ApiResponse<List<SavedJobResponse>>> getSavedJobs(Authentication authentication) {
        List<SavedJobResponse> list = savedJobService.getSavedJobs(authentication.getName());
        return ResponseEntity.ok(ApiResponse.success("Saved jobs retrieved successfully", list));
    }

    @PostMapping("/{jobId}")
    @PreAuthorize("hasAnyRole('CANDIDATE', 'ADMIN')")
    public ResponseEntity<ApiResponse<SavedJobResponse>> toggleSaveJob(
            Authentication authentication,
            @PathVariable Long jobId,
            @RequestBody(required = false) SaveJobRequest request) {
        SavedJobResponse response = savedJobService.toggleSaveJob(jobId, authentication.getName(), request);
        String msg = response != null ? "Job saved successfully" : "Job removed from saved list";
        return ResponseEntity.ok(ApiResponse.success(msg, response));
    }

    @DeleteMapping("/{jobId}")
    @PreAuthorize("hasAnyRole('CANDIDATE', 'ADMIN')")
    public ResponseEntity<ApiResponse<Void>> removeSavedJob(
            Authentication authentication,
            @PathVariable Long jobId) {
        savedJobService.removeSavedJob(jobId, authentication.getName());
        return ResponseEntity.ok(ApiResponse.success("Job removed from saved list", null));
    }

    @PutMapping("/{jobId}/notes")
    @PreAuthorize("hasAnyRole('CANDIDATE', 'ADMIN')")
    public ResponseEntity<ApiResponse<SavedJobResponse>> updateNotes(
            Authentication authentication,
            @PathVariable Long jobId,
            @RequestBody SaveJobRequest request) {
        SavedJobResponse response = savedJobService.updateSavedJobNotes(jobId, authentication.getName(), request);
        return ResponseEntity.ok(ApiResponse.success("Saved job note updated successfully", response));
    }
}

