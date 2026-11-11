package com.talenthive.service;

import com.talenthive.dto.request.ApplicationStatusUpdateRequest;
import com.talenthive.dto.request.CandidateInterviewResponseRequest;
import com.talenthive.dto.request.JobApplicationRequest;
import com.talenthive.dto.request.ScheduleInterviewRequest;
import com.talenthive.dto.response.JobApplicationResponse;
import com.talenthive.model.ApplicationStatus;

import java.util.List;

public interface JobApplicationService {

    JobApplicationResponse applyForJob(String candidateEmail, JobApplicationRequest request);

    List<JobApplicationResponse> getCandidateApplications(String candidateEmail, ApplicationStatus optionalStatus);

    JobApplicationResponse getApplicationById(Long applicationId, String userEmail);

    JobApplicationResponse withdrawApplication(Long applicationId, String candidateEmail);

    JobApplicationResponse respondToInterview(Long applicationId, String candidateEmail, CandidateInterviewResponseRequest request);

    List<JobApplicationResponse> getEmployerApplications(String employerEmail, Long optionalJobId, ApplicationStatus optionalStatus);

    JobApplicationResponse updateApplicationStatus(Long applicationId, String employerEmail, ApplicationStatusUpdateRequest request);

    JobApplicationResponse scheduleInterview(Long applicationId, String employerEmail, ScheduleInterviewRequest request);

    JobApplicationResponse extendOffer(Long applicationId, String employerEmail, com.talenthive.dto.request.OfferExtendRequest request);

    JobApplicationResponse respondToOffer(Long applicationId, String candidateEmail, com.talenthive.dto.request.OfferResponseRequest request);
}

