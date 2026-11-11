package com.talenthive.dto.response;

public class AdminMetricsResponse {

    private long totalUsers;
    private long candidateCount;
    private long employerCount;
    private long adminCount;

    private long totalCompanies;
    private long verifiedCompanies;
    private long pendingVerificationCompanies;

    private long totalJobs;
    private long activeJobs;
    private long draftJobs;
    private long flaggedJobs;

    private long totalApplications;
    private long underReviewApplications;
    private long shortlistedApplications;
    private long interviewScheduledApplications;
    private long offeredApplications;
    private long hiredApplications;
    private long rejectedApplications;

    private long pendingDisputes;
    private long totalAuditLogs;

    private double applicationConversionRate;
    private double avgHiringVelocityDays;

    public AdminMetricsResponse() {
    }

    public long getTotalUsers() {
        return totalUsers;
    }

    public void setTotalUsers(long totalUsers) {
        this.totalUsers = totalUsers;
    }

    public long getCandidateCount() {
        return candidateCount;
    }

    public void setCandidateCount(long candidateCount) {
        this.candidateCount = candidateCount;
    }

    public long getEmployerCount() {
        return employerCount;
    }

    public void setEmployerCount(long employerCount) {
        this.employerCount = employerCount;
    }

    public long getAdminCount() {
        return adminCount;
    }

    public void setAdminCount(long adminCount) {
        this.adminCount = adminCount;
    }

    public long getTotalCompanies() {
        return totalCompanies;
    }

    public void setTotalCompanies(long totalCompanies) {
        this.totalCompanies = totalCompanies;
    }

    public long getVerifiedCompanies() {
        return verifiedCompanies;
    }

    public void setVerifiedCompanies(long verifiedCompanies) {
        this.verifiedCompanies = verifiedCompanies;
    }

    public long getPendingVerificationCompanies() {
        return pendingVerificationCompanies;
    }

    public void setPendingVerificationCompanies(long pendingVerificationCompanies) {
        this.pendingVerificationCompanies = pendingVerificationCompanies;
    }

    public long getTotalJobs() {
        return totalJobs;
    }

    public void setTotalJobs(long totalJobs) {
        this.totalJobs = totalJobs;
    }

    public long getActiveJobs() {
        return activeJobs;
    }

    public void setActiveJobs(long activeJobs) {
        this.activeJobs = activeJobs;
    }

    public long getDraftJobs() {
        return draftJobs;
    }

    public void setDraftJobs(long draftJobs) {
        this.draftJobs = draftJobs;
    }

    public long getFlaggedJobs() {
        return flaggedJobs;
    }

    public void setFlaggedJobs(long flaggedJobs) {
        this.flaggedJobs = flaggedJobs;
    }

    public long getTotalApplications() {
        return totalApplications;
    }

    public void setTotalApplications(long totalApplications) {
        this.totalApplications = totalApplications;
    }

    public long getUnderReviewApplications() {
        return underReviewApplications;
    }

    public void setUnderReviewApplications(long underReviewApplications) {
        this.underReviewApplications = underReviewApplications;
    }

    public long getShortlistedApplications() {
        return shortlistedApplications;
    }

    public void setShortlistedApplications(long shortlistedApplications) {
        this.shortlistedApplications = shortlistedApplications;
    }

    public long getInterviewScheduledApplications() {
        return interviewScheduledApplications;
    }

    public void setInterviewScheduledApplications(long interviewScheduledApplications) {
        this.interviewScheduledApplications = interviewScheduledApplications;
    }

    public long getOfferedApplications() {
        return offeredApplications;
    }

    public void setOfferedApplications(long offeredApplications) {
        this.offeredApplications = offeredApplications;
    }

    public long getHiredApplications() {
        return hiredApplications;
    }

    public void setHiredApplications(long hiredApplications) {
        this.hiredApplications = hiredApplications;
    }

    public long getRejectedApplications() {
        return rejectedApplications;
    }

    public void setRejectedApplications(long rejectedApplications) {
        this.rejectedApplications = rejectedApplications;
    }

    public long getPendingDisputes() {
        return pendingDisputes;
    }

    public void setPendingDisputes(long pendingDisputes) {
        this.pendingDisputes = pendingDisputes;
    }

    public long getTotalAuditLogs() {
        return totalAuditLogs;
    }

    public void setTotalAuditLogs(long totalAuditLogs) {
        this.totalAuditLogs = totalAuditLogs;
    }

    public double getApplicationConversionRate() {
        return applicationConversionRate;
    }

    public void setApplicationConversionRate(double applicationConversionRate) {
        this.applicationConversionRate = applicationConversionRate;
    }

    public double getAvgHiringVelocityDays() {
        return avgHiringVelocityDays;
    }

    public void setAvgHiringVelocityDays(double avgHiringVelocityDays) {
        this.avgHiringVelocityDays = avgHiringVelocityDays;
    }
}

