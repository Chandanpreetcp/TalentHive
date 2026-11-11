package com.talenthive.repository;

import com.talenthive.model.CompanyProfile;
import com.talenthive.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface CompanyProfileRepository extends JpaRepository<CompanyProfile, Long> {

    Optional<CompanyProfile> findByEmployer(User employer);

    Optional<CompanyProfile> findByEmployerId(Long employerId);

    @Query("SELECT cp FROM CompanyProfile cp WHERE LOWER(cp.employer.email) = LOWER(:email)")
    Optional<CompanyProfile> findByEmployerEmailIgnoreCase(@Param("email") String email);

    boolean existsByEmployer(User employer);
}
