package com.talenthive.repository;

import com.talenthive.model.ApplicationStatus;
import com.talenthive.model.JobApplication;
import com.talenthive.model.User;
import com.talenthive.model.WorkforceRequirement;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface JobApplicationRepository extends JpaRepository<JobApplication, Long> {

    List<JobApplication> findByCandidateOrderByAppliedAtDesc(User candidate);

    List<JobApplication> findByCandidateAndStatusOrderByAppliedAtDesc(User candidate, ApplicationStatus status);

    @Query("SELECT a FROM JobApplication a " +
           "JOIN FETCH a.job j " +
           "JOIN FETCH j.companyProfile cp " +
           "WHERE cp.employer = :employer " +
           "ORDER BY a.appliedAt DESC")
    List<JobApplication> findByEmployer(@Param("employer") User employer);

    @Query("SELECT a FROM JobApplication a " +
           "JOIN FETCH a.job j " +
           "JOIN FETCH j.companyProfile cp " +
           "WHERE cp.employer = :employer AND a.status = :status " +
           "ORDER BY a.appliedAt DESC")
    List<JobApplication> findByEmployerAndStatus(@Param("employer") User employer, @Param("status") ApplicationStatus status);

    List<JobApplication> findByJobIdOrderByAppliedAtDesc(Long jobId);

    List<JobApplication> findByJobIdAndStatusOrderByAppliedAtDesc(Long jobId, ApplicationStatus status);

    Optional<JobApplication> findByCandidateAndJob(User candidate, WorkforceRequirement job);

    boolean existsByCandidateAndJob(User candidate, WorkforceRequirement job);

    long countByCandidate(User candidate);

    @Query("SELECT COUNT(a) FROM JobApplication a " +
           "JOIN a.job j " +
           "JOIN j.companyProfile cp " +
           "WHERE cp.employer = :employer")
    long countByEmployer(@Param("employer") User employer);

    @Query("SELECT COUNT(a) FROM JobApplication a " +
           "JOIN a.job j " +
           "JOIN j.companyProfile cp " +
           "WHERE cp.employer = :employer AND a.status = :status")
    long countByEmployerAndStatus(@Param("employer") User employer, @Param("status") ApplicationStatus status);
}

