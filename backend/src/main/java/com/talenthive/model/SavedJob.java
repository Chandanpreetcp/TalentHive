package com.talenthive.model;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "saved_jobs", uniqueConstraints = {
        @UniqueConstraint(name = "uk_saved_job_candidate_job", columnNames = {"candidate_user_id", "job_id"})
}, indexes = {
        @Index(name = "idx_saved_job_candidate", columnList = "candidate_user_id"),
        @Index(name = "idx_saved_job_saved_at", columnList = "saved_at")
})
public class SavedJob {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id", updatable = false, nullable = false)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "candidate_user_id", nullable = false)
    private User candidate;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "job_id", nullable = false)
    private WorkforceRequirement job;

    @Column(name = "notes", columnDefinition = "TEXT")
    private String notes;

    @Column(name = "saved_at", nullable = false, updatable = false)
    private Instant savedAt;

    public SavedJob() {
    }

    public SavedJob(User candidate, WorkforceRequirement job) {
        this.candidate = candidate;
        this.job = job;
    }

    public SavedJob(User candidate, WorkforceRequirement job, String notes) {
        this.candidate = candidate;
        this.job = job;
        this.notes = notes;
    }

    @PrePersist
    protected void onCreate() {
        this.savedAt = Instant.now();
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public User getCandidate() {
        return candidate;
    }

    public void setCandidate(User candidate) {
        this.candidate = candidate;
    }

    public WorkforceRequirement getJob() {
        return job;
    }

    public void setJob(WorkforceRequirement job) {
        this.job = job;
    }

    public String getNotes() {
        return notes;
    }

    public void setNotes(String notes) {
        this.notes = notes;
    }

    public Instant getSavedAt() {
        return savedAt;
    }

    public void setSavedAt(Instant savedAt) {
        this.savedAt = savedAt;
    }
}

