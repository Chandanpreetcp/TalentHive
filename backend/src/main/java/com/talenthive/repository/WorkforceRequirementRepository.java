package com.talenthive.repository;

import com.talenthive.model.RequirementStatus;
import com.talenthive.model.WorkforceRequirement;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface WorkforceRequirementRepository extends JpaRepository<WorkforceRequirement, Long> {

    List<WorkforceRequirement> findByCompanyProfileIdAndDeletedFalseOrderByUpdatedAtDesc(Long companyProfileId);

    List<WorkforceRequirement> findByDeletedFalse();

    List<WorkforceRequirement> findByDeletedFalseOrderByCreatedAtDesc();

    List<WorkforceRequirement> findByCompanyProfileIdAndDeletedFalseAndStatusOrderByUpdatedAtDesc(Long companyProfileId, RequirementStatus status);

    Optional<WorkforceRequirement> findByIdAndCompanyProfileIdAndDeletedFalse(Long id, Long companyProfileId);

    Optional<WorkforceRequirement> findByIdAndCompanyProfileId(Long id, Long companyProfileId);

    List<WorkforceRequirement> findByCompanyProfileIdAndDeletedTrueOrderByDeletedAtDesc(Long companyProfileId);

    boolean existsByIdAndCompanyProfileIdAndDeletedFalse(Long id, Long companyProfileId);

    long countByCompanyProfileIdAndDeletedFalse(Long companyProfileId);

    long countByCompanyProfileIdAndDeletedFalseAndStatus(Long companyProfileId, RequirementStatus status);

    long countByCompanyProfileIdAndDeletedTrue(Long companyProfileId);

    @Query("SELECT r FROM WorkforceRequirement r " +
           "JOIN FETCH r.companyProfile cp " +
           "WHERE r.status = 'POSTED' AND r.deleted = false " +
           "AND (r.postingTarget IS NULL OR r.postingTarget <> com.talenthive.model.PostingTarget.FOR_TALENTHIVE) " +
           "AND (:query IS NULL OR :query = '' OR LOWER(r.title) LIKE LOWER(CONCAT('%', :query, '%')) OR LOWER(r.jobRole) LIKE LOWER(CONCAT('%', :query, '%')) OR LOWER(cp.companyName) LIKE LOWER(CONCAT('%', :query, '%'))) " +
           "AND (:location IS NULL OR :location = '' OR LOWER(cp.officeLocation) LIKE LOWER(CONCAT('%', :location, '%')) OR LOWER(r.opportunityType) LIKE LOWER(CONCAT('%', :location, '%'))) " +
           "ORDER BY r.postedAt DESC NULLS LAST, r.createdAt DESC")
    List<WorkforceRequirement> searchPostedJobs(@Param("query") String query, @Param("location") String location);

    Optional<WorkforceRequirement> findByIdAndStatusAndDeletedFalse(Long id, RequirementStatus status);
}
