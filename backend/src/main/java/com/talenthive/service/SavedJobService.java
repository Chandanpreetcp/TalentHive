package com.talenthive.service;

import com.talenthive.dto.request.SaveJobRequest;
import com.talenthive.dto.response.SavedJobResponse;

import java.util.List;

public interface SavedJobService {

    List<SavedJobResponse> getSavedJobs(String candidateEmail);

    SavedJobResponse toggleSaveJob(Long jobId, String candidateEmail, SaveJobRequest request);

    void removeSavedJob(Long jobId, String candidateEmail);

    SavedJobResponse updateSavedJobNotes(Long jobId, String candidateEmail, SaveJobRequest request);

    boolean isJobSaved(Long jobId, String candidateEmail);
}

