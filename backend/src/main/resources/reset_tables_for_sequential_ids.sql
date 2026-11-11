-- Run this script in Beekeeper Studio or psql if your local database already had tables created with UUIDs.
-- This drops the existing UUID tables so Hibernate can recreate them with BIGSERIAL / BIGINT IDENTITY sequential numbers (1, 2, 3, ...).

DROP TABLE IF EXISTS job_applications CASCADE;
DROP TABLE IF EXISTS candidate_certifications CASCADE;
DROP TABLE IF EXISTS candidate_skills CASCADE;
DROP TABLE IF EXISTS candidate_educations CASCADE;
DROP TABLE IF EXISTS candidate_experiences CASCADE;
DROP TABLE IF EXISTS candidate_profiles CASCADE;
DROP TABLE IF EXISTS workforce_requirements CASCADE;
DROP TABLE IF EXISTS company_profiles CASCADE;
DROP TABLE IF EXISTS users CASCADE;

