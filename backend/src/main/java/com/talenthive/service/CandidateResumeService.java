package com.talenthive.service;

import com.talenthive.dto.request.CandidateResumeRequest;
import com.talenthive.dto.response.CandidateResumeResponse;
import com.talenthive.model.CandidateResume;
import org.springframework.core.io.Resource;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

public interface CandidateResumeService {

    List<CandidateResumeResponse> getCandidateResumes(String candidateEmail);

    CandidateResumeResponse addResume(String candidateEmail, CandidateResumeRequest request);

    CandidateResumeResponse uploadResumeFile(String candidateEmail, MultipartFile file, String title, boolean isDefault);

    CandidateResumeResponse updateResume(Long resumeId, String candidateEmail, CandidateResumeRequest request);

    CandidateResumeResponse setDefaultResume(Long resumeId, String candidateEmail);

    void deleteResume(Long resumeId, String candidateEmail);

    CandidateResumeResponse getDefaultResume(String candidateEmail);

    Resource loadResumeFile(Long resumeId, String userEmail);

    CandidateResume getResumeEntity(Long resumeId, String userEmail);
}


