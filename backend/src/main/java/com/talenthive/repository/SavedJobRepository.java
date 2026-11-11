package com.talenthive.repository;

import com.talenthive.model.SavedJob;
import com.talenthive.model.User;
import com.talenthive.model.WorkforceRequirement;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface SavedJobRepository extends JpaRepository<SavedJob, Long> {

    @Query("SELECT s FROM SavedJob s " +
           "JOIN FETCH s.job j " +
           "JOIN FETCH j.companyProfile cp " +
           "WHERE s.candidate = :candidate " +
           "ORDER BY s.savedAt DESC")
    List<SavedJob> findByCandidateOrderBySavedAtDesc(@Param("candidate") User candidate);

    Optional<SavedJob> findByCandidateAndJob(User candidate, WorkforceRequirement job);

    boolean existsByCandidateAndJob(User candidate, WorkforceRequirement job);

    void deleteByCandidateAndJob(User candidate, WorkforceRequirement job);

    long countByCandidate(User candidate);
}

