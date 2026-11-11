package com.talenthive.repository;

import com.talenthive.model.DisputeReport;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface DisputeReportRepository extends JpaRepository<DisputeReport, Long> {
    List<DisputeReport> findAllByOrderByCreatedAtDesc();
    long countByStatus(String status);
}

