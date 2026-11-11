package com.talenthive.controller;

import com.talenthive.dto.response.ApiResponse;
import com.talenthive.dto.response.WorkforceRequirementResponse;
import com.talenthive.exception.ResourceNotFoundException;
import com.talenthive.model.RequirementStatus;
import com.talenthive.model.WorkforceRequirement;
import com.talenthive.repository.WorkforceRequirementRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/jobs")
public class JobController {

    private final WorkforceRequirementRepository requirementRepository;

    public JobController(WorkforceRequirementRepository requirementRepository) {
        this.requirementRepository = requirementRepository;
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<WorkforceRequirementResponse>>> getPostedJobs(
            @RequestParam(required = false) String q,
            @RequestParam(required = false) String location) {
        String query = q != null ? q.trim() : "";
        String loc = location != null ? location.trim() : "";

        List<WorkforceRequirement> jobs = requirementRepository.searchPostedJobs(query, loc);

        List<WorkforceRequirementResponse> response = jobs.stream()
                .map(WorkforceRequirementResponse::fromEntity)
                .collect(Collectors.toList());

        return ResponseEntity.ok(ApiResponse.success("Active job opportunities retrieved successfully", response));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<WorkforceRequirementResponse>> getJobById(@PathVariable Long id) {
        WorkforceRequirement job = requirementRepository.findByIdAndStatusAndDeletedFalse(id, RequirementStatus.POSTED)
                .orElseThrow(() -> new ResourceNotFoundException("Job opportunity not found with id: " + id));

        return ResponseEntity.ok(ApiResponse.success("Job details retrieved successfully", WorkforceRequirementResponse.fromEntity(job)));
    }
}

