package com.talenthive.service;

import com.talenthive.dto.request.CandidateProfileRequest;
import com.talenthive.dto.response.CandidateProfileResponse;

public interface CandidateProfileService {

    CandidateProfileResponse getProfileByCandidateEmail(String candidateEmail);

    CandidateProfileResponse getProfileById(Long profileId);

    CandidateProfileResponse createOrUpdateProfile(String candidateEmail, CandidateProfileRequest request);

    CandidateProfileResponse updateProfile(String candidateEmail, CandidateProfileRequest request);
}

