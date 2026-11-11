package com.talenthive.repository;

import com.talenthive.model.CandidateProfile;
import com.talenthive.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface CandidateProfileRepository extends JpaRepository<CandidateProfile, Long> {

    Optional<CandidateProfile> findByCandidate(User candidate);

    Optional<CandidateProfile> findByCandidateId(Long candidateId);

    @Query("SELECT cp FROM CandidateProfile cp " +
           "LEFT JOIN FETCH cp.candidate " +
           "LEFT JOIN FETCH cp.experiences " +
           "WHERE LOWER(cp.candidate.email) = LOWER(:email)")
    Optional<CandidateProfile> findByCandidateEmailWithDetails(@Param("email") String email);

    @Query("SELECT cp FROM CandidateProfile cp WHERE LOWER(cp.candidate.email) = LOWER(:email)")
    Optional<CandidateProfile> findByCandidateEmailIgnoreCase(@Param("email") String email);

    boolean existsByCandidate(User candidate);
}

