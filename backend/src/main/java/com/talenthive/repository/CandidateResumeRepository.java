package com.talenthive.repository;

import com.talenthive.model.CandidateResume;
import com.talenthive.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface CandidateResumeRepository extends JpaRepository<CandidateResume, Long> {

    List<CandidateResume> findByCandidateOrderByUploadedAtDesc(User candidate);

    Optional<CandidateResume> findByIdAndCandidate(Long id, User candidate);

    Optional<CandidateResume> findByCandidateAndIsDefaultTrue(User candidate);

    long countByCandidate(User candidate);

    @Modifying
    @Query("UPDATE CandidateResume r SET r.isDefault = false WHERE r.candidate = :candidate")
    void clearDefaultResumes(@Param("candidate") User candidate);
}

