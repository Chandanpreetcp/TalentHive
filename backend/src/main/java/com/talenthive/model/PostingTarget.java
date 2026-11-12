package com.talenthive.model;

public enum PostingTarget {
    DIRECT_CANDIDATES, // Directly to candidates (reflects in candidate feed and admin)
    FOR_TALENTHIVE,    // Sent to TalentHive recruitment team (reflects in admin only)
    BOTH               // Both candidates and TalentHive (reflects in candidate feed and admin)
}

