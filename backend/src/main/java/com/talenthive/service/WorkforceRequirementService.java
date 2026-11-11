package com.talenthive.service;

import com.talenthive.dto.request.WorkforceRequirementRequest;
import com.talenthive.dto.response.WorkforceRequirementResponse;

import java.util.List;

public interface WorkforceRequirementService {

    List<WorkforceRequirementResponse> getRequirements(String employerEmail);

    WorkforceRequirementResponse getRequirementById(String employerEmail, Long requirementId);

    WorkforceRequirementResponse createRequirement(String employerEmail, WorkforceRequirementRequest request);

    WorkforceRequirementResponse updateRequirement(String employerEmail, Long requirementId, WorkforceRequirementRequest request);

    WorkforceRequirementResponse postRequirement(String employerEmail, Long requirementId);

    void deleteRequirement(String employerEmail, Long requirementId);

    WorkforceRequirementResponse restoreRequirement(String employerEmail, Long requirementId);

    List<WorkforceRequirementResponse> getTrashRequirements(String employerEmail);
}
