package com.talenthive.controller;

import com.talenthive.dto.request.WorkforceRequirementRequest;
import com.talenthive.dto.response.ApiResponse;
import com.talenthive.dto.response.WorkforceRequirementResponse;
import com.talenthive.service.WorkforceRequirementService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/employer/requirements")
@PreAuthorize("hasAnyRole('EMPLOYER', 'ADMIN')")
public class WorkforceRequirementController {

    private final WorkforceRequirementService requirementService;

    public WorkforceRequirementController(WorkforceRequirementService requirementService) {
        this.requirementService = requirementService;
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<WorkforceRequirementResponse>>> getRequirements(
            Authentication authentication) {
        List<WorkforceRequirementResponse> requirements = requirementService.getRequirements(authentication.getName());
        return ResponseEntity.ok(ApiResponse.success("Workforce requirements retrieved successfully", requirements));
    }

    @GetMapping("/trash")
    public ResponseEntity<ApiResponse<List<WorkforceRequirementResponse>>> getTrashRequirements(
            Authentication authentication) {
        List<WorkforceRequirementResponse> trash = requirementService.getTrashRequirements(authentication.getName());
        return ResponseEntity.ok(ApiResponse.success("Soft-deleted workforce requirements retrieved successfully", trash));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<WorkforceRequirementResponse>> getRequirementById(
            Authentication authentication,
            @PathVariable Long id) {
        WorkforceRequirementResponse requirement = requirementService.getRequirementById(authentication.getName(), id);
        return ResponseEntity.ok(ApiResponse.success("Workforce requirement retrieved successfully", requirement));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<WorkforceRequirementResponse>> createRequirement(
            Authentication authentication,
            @Valid @RequestBody WorkforceRequirementRequest request) {
        WorkforceRequirementResponse created = requirementService.createRequirement(authentication.getName(), request);
        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(ApiResponse.success("Workforce requirement created successfully", created));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<WorkforceRequirementResponse>> updateRequirement(
            Authentication authentication,
            @PathVariable Long id,
            @Valid @RequestBody WorkforceRequirementRequest request) {
        WorkforceRequirementResponse updated = requirementService.updateRequirement(authentication.getName(), id, request);
        return ResponseEntity.ok(ApiResponse.success("Workforce requirement updated successfully", updated));
    }

    @PostMapping("/{id}/post")
    public ResponseEntity<ApiResponse<WorkforceRequirementResponse>> postRequirement(
            Authentication authentication,
            @PathVariable Long id) {
        WorkforceRequirementResponse posted = requirementService.postRequirement(authentication.getName(), id);
        return ResponseEntity.ok(ApiResponse.success("Workforce requirement posted successfully", posted));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteRequirement(
            Authentication authentication,
            @PathVariable Long id) {
        requirementService.deleteRequirement(authentication.getName(), id);
        return ResponseEntity.ok(ApiResponse.success("Workforce requirement soft-deleted successfully", null));
    }

    @PostMapping("/{id}/restore")
    public ResponseEntity<ApiResponse<WorkforceRequirementResponse>> restoreRequirement(
            Authentication authentication,
            @PathVariable Long id) {
        WorkforceRequirementResponse restored = requirementService.restoreRequirement(authentication.getName(), id);
        return ResponseEntity.ok(ApiResponse.success("Workforce requirement restored successfully", restored));
    }
}
