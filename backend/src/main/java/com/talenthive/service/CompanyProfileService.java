package com.talenthive.service;

import com.talenthive.dto.request.CompanyProfileRequest;
import com.talenthive.dto.response.CompanyProfileResponse;

public interface CompanyProfileService {

    CompanyProfileResponse getProfileByEmployerEmail(String employerEmail);

    CompanyProfileResponse createProfile(String employerEmail, CompanyProfileRequest request);

    CompanyProfileResponse updateProfile(String employerEmail, CompanyProfileRequest request);
}
