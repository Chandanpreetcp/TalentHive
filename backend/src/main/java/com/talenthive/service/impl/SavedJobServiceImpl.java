package com.talenthive.service.impl;

import com.talenthive.dto.request.SaveJobRequest;
import com.talenthive.dto.response.SavedJobResponse;
import com.talenthive.exception.ResourceNotFoundException;
import com.talenthive.model.SavedJob;
import com.talenthive.model.User;
import com.talenthive.model.WorkforceRequirement;
import com.talenthive.repository.SavedJobRepository;
import com.talenthive.repository.UserRepository;
import com.talenthive.repository.WorkforceRequirementRepository;
import com.talenthive.service.SavedJobService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
@Transactional
public class SavedJobServiceImpl implements SavedJobService {

    private static final Logger log = LoggerFactory.getLogger(SavedJobServiceImpl.class);

    private final SavedJobRepository savedJobRepository;
    private final UserRepository userRepository;
    private final WorkforceRequirementRepository requirementRepository;

    public SavedJobServiceImpl(SavedJobRepository savedJobRepository,
                               UserRepository userRepository,
                               WorkforceRequirementRepository requirementRepository) {
        this.savedJobRepository = savedJobRepository;
        this.userRepository = userRepository;
        this.requirementRepository = requirementRepository;
    }

    @Override
    @Transactional(readOnly = true)
    public List<SavedJobResponse> getSavedJobs(String candidateEmail) {
        User candidate = userRepository.findByEmailIgnoreCase(candidateEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + candidateEmail));

        return savedJobRepository.findByCandidateOrderBySavedAtDesc(candidate)
                .stream()
                .map(SavedJobResponse::fromEntity)
                .collect(Collectors.toList());
    }

    @Override
    public SavedJobResponse toggleSaveJob(Long jobId, String candidateEmail, SaveJobRequest request) {
        User candidate = userRepository.findByEmailIgnoreCase(candidateEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + candidateEmail));

        WorkforceRequirement job = requirementRepository.findById(jobId)
                .orElseThrow(() -> new ResourceNotFoundException("Job not found with ID: " + jobId));

        Optional<SavedJob> existing = savedJobRepository.findByCandidateAndJob(candidate, job);
        if (existing.isPresent()) {
            savedJobRepository.delete(existing.get());
            log.info("Job #{} unsaved by candidate: {}", jobId, candidateEmail);
            return null;
        } else {
            String notes = request != null ? request.getNotes() : null;
            SavedJob savedJob = new SavedJob(candidate, job, notes);
            SavedJob created = savedJobRepository.save(savedJob);
            log.info("Job #{} saved by candidate: {}", jobId, candidateEmail);
            return SavedJobResponse.fromEntity(created);
        }
    }

    @Override
    public void removeSavedJob(Long jobId, String candidateEmail) {
        User candidate = userRepository.findByEmailIgnoreCase(candidateEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + candidateEmail));

        WorkforceRequirement job = requirementRepository.findById(jobId)
                .orElseThrow(() -> new ResourceNotFoundException("Job not found with ID: " + jobId));

        savedJobRepository.deleteByCandidateAndJob(candidate, job);
        log.info("Job #{} removed from saved list for candidate: {}", jobId, candidateEmail);
    }

    @Override
    public SavedJobResponse updateSavedJobNotes(Long jobId, String candidateEmail, SaveJobRequest request) {
        User candidate = userRepository.findByEmailIgnoreCase(candidateEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + candidateEmail));

        WorkforceRequirement job = requirementRepository.findById(jobId)
                .orElseThrow(() -> new ResourceNotFoundException("Job not found with ID: " + jobId));

        SavedJob saved = savedJobRepository.findByCandidateAndJob(candidate, job)
                .orElseThrow(() -> new ResourceNotFoundException("Saved job entry not found for job ID: " + jobId));

        saved.setNotes(request != null ? request.getNotes() : null);
        SavedJob updated = savedJobRepository.save(saved);
        return SavedJobResponse.fromEntity(updated);
    }

    @Override
    @Transactional(readOnly = true)
    public boolean isJobSaved(Long jobId, String candidateEmail) {
        User candidate = userRepository.findByEmailIgnoreCase(candidateEmail).orElse(null);
        if (candidate == null) return false;

        WorkforceRequirement job = requirementRepository.findById(jobId).orElse(null);
        if (job == null) return false;

        return savedJobRepository.existsByCandidateAndJob(candidate, job);
    }
}

