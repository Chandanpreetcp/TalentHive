package com.talenthive.config;

import com.talenthive.model.*;
import com.talenthive.repository.*;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.time.Instant;
import java.util.List;

@Component
public class DataInitializer implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DataInitializer.class);

    private final UserRepository userRepository;
    private final CandidateProfileRepository candidateProfileRepository;
    private final CandidateResumeRepository candidateResumeRepository;
    private final CompanyProfileRepository companyProfileRepository;
    private final WorkforceRequirementRepository requirementRepository;
    private final JobApplicationRepository applicationRepository;
    private final SavedJobRepository savedJobRepository;
    private final NotificationRepository notificationRepository;
    private final AuditLogRepository auditLogRepository;
    private final DisputeReportRepository disputeReportRepository;
    private final PasswordEncoder passwordEncoder;

    public DataInitializer(UserRepository userRepository,
                           CandidateProfileRepository candidateProfileRepository,
                           CandidateResumeRepository candidateResumeRepository,
                           CompanyProfileRepository companyProfileRepository,
                           WorkforceRequirementRepository requirementRepository,
                           JobApplicationRepository applicationRepository,
                           SavedJobRepository savedJobRepository,
                           NotificationRepository notificationRepository,
                           AuditLogRepository auditLogRepository,
                           DisputeReportRepository disputeReportRepository,
                           PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.candidateProfileRepository = candidateProfileRepository;
        this.candidateResumeRepository = candidateResumeRepository;
        this.companyProfileRepository = companyProfileRepository;
        this.requirementRepository = requirementRepository;
        this.applicationRepository = applicationRepository;
        this.savedJobRepository = savedJobRepository;
        this.notificationRepository = notificationRepository;
        this.auditLogRepository = auditLogRepository;
        this.disputeReportRepository = disputeReportRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        seedAdmin();
        User candidate = seedCandidate();
        seedResumes(candidate);
        seedEmployersAndJobs();
        seedApplicationsAndSavedJobs(candidate);
        seedNotifications(candidate);
        seedAdminAuditAndDisputes();
    }

    private void seedAdminAuditAndDisputes() {
        if (disputeReportRepository.count() == 0) {
            DisputeReport dispute = new DisputeReport(
                    "candidate@talenthive.com",
                    "JOB_POSTING",
                    1L,
                    "Staff Distributed Systems Engineer - Stripe",
                    "MISLEADING_INFO",
                    "Job description indicated full remote flexibility, but candidate received recruiter note stating mandatory 3 days on-site in Austin."
            );
            disputeReportRepository.save(dispute);
            log.info("Seeded initial dispute report");
        }

        if (auditLogRepository.count() == 0) {
            auditLogRepository.save(new AuditLog(
                    "admin@talenthive.com",
                    "COMPANY_VERIFICATION_VERIFIED",
                    "COMPANY",
                    1L,
                    "Stripe Inc.",
                    "Verified corporate registration documents and tax identifier with state registry."
            ));
            auditLogRepository.save(new AuditLog(
                    "admin@talenthive.com",
                    "JOB_MODERATION_APPROVE",
                    "JOB",
                    1L,
                    "Staff Distributed Systems Engineer",
                    "Content policy and EEO compliance check passed."
            ));
            auditLogRepository.save(new AuditLog(
                    "admin@talenthive.com",
                    "USER_STATUS_CHANGE_ACTIVE",
                    "USER",
                    2L,
                    "careers@stripe.com",
                    "Authorized employer access and verified enterprise email domain."
            ));
            log.info("Seeded initial audit logs");
        }
    }

    private void seedAdmin() {
        final String email = "admin@talenthive.com";
        User admin = userRepository.findByEmailIgnoreCase(email).orElse(null);
        if (admin == null) {
            try {
                User newAdmin = new User(
                        email,
                        passwordEncoder.encode("Admin@2026!"),
                        "Alex",
                        "Admin",
                        "+919876500001",
                        Role.ADMIN
                );
                newAdmin.setStatus(UserStatus.ACTIVE);
                admin = userRepository.save(newAdmin);
                log.info("Default administrator account created: {}", email);
            } catch (Exception ex) {
                admin = userRepository.findByEmailIgnoreCase(email).orElse(null);
            }
        }
        if (admin == null) return;

        if (!companyProfileRepository.existsByEmployer(admin)) {
            CompanyProfile adminCompany = new CompanyProfile(
                    admin,
                    "TalentHive",
                    null,
                    "Technology & Human Capital",
                    "1000+ employees",
                    "Official talent acquisition platform connecting high-growth enterprises with vetted talent.",
                    "Remote / Global",
                    "https://talenthive.com",
                    email,
                    admin.getPhone()
            );
            companyProfileRepository.save(adminCompany);
            log.info("Default TalentHive platform company profile seeded for admin");
        }
    }

    private User seedCandidate() {
        final String email = "aman.sharma@example.com";
        User candidate = userRepository.findByEmailIgnoreCase(email).orElse(null);

        if (candidate == null) {
            try {
                User newCandidate = new User(
                        email,
                        passwordEncoder.encode("Password123!"),
                        "Aman",
                        "Sharma",
                        "+919876543210",
                        Role.CANDIDATE
                );
                newCandidate.setStatus(UserStatus.ACTIVE);
                candidate = userRepository.save(newCandidate);
                log.info("Default candidate account created: {}", email);
            } catch (Exception ex) {
                candidate = userRepository.findByEmailIgnoreCase(email).orElse(null);
            }
        }
        if (candidate == null) return null;

        // Seed initial candidate profile if none exists
        if (!candidateProfileRepository.existsByCandidate(candidate)) {
            CandidateProfile profile = new CandidateProfile(candidate);
            profile.setHeadline("Senior Full-Stack Engineer | React, Spring Boot & Distributed Systems");
            profile.setSummary("Passionate full-stack software engineer with 5+ years of experience designing, architecting, and scaling high-throughput web applications and cloud microservices. Proficient in React, TypeScript, Java, Spring Boot, and PostgreSQL with a strong eye for clean modular architecture, aesthetic UX, and performance optimization.");
            profile.setPhone(candidate.getPhone());
            profile.setCity("Bengaluru");
            profile.setState("Karnataka");
            profile.setCountry("India");
            profile.setPostalCode("560001");
            profile.setRemotePreference("HYBRID");
            profile.setOpenToRelocation(true);
            profile.setCurrentJobTitle("Senior Full-Stack Engineer");
            profile.setYearsOfExperience(5);
            profile.setDesiredJobTitle("Senior / Lead Full-Stack Engineer");
            profile.setExpectedSalary(2400000L);
            profile.setExpectedSalaryCurrency("INR");
            profile.setNoticePeriod("30 Days");
            profile.setResumeFileName("Aman_Sharma_FullStack.pdf");

            // Experiences
            CandidateExperience exp1 = new CandidateExperience(
                    profile,
                    "Senior Full-Stack Engineer",
                    "Razorpay",
                    "Bengaluru, Karnataka",
                    "Hybrid",
                    "Jul 2022",
                    "Present",
                    true,
                    "• Led architecture of high-traffic merchant dashboard serving 50M+ monthly requests with React 18, Vite, and Spring Boot 3.\n• Engineered distributed idempotency keys reducing payment retry duplicates by 99.4%.\n• Mentored 6 junior engineers and spearheaded adoption of TypeScript and Tailwind CSS design systems.",
                    0
            );
            profile.addExperience(exp1);

            CandidateExperience exp2 = new CandidateExperience(
                    profile,
                    "Software Engineer II",
                    "Swiggy",
                    "Bengaluru, Karnataka",
                    "On-site",
                    "Aug 2019",
                    "Jun 2022",
                    false,
                    "• Designed real-time rider tracking and delivery dispatch pipeline using Spring Cloud, Kafka, and Redis.\n• Optimized PostgreSQL query execution plans, slashing 95th-percentile order status latency from 450ms to 65ms.\n• Implemented micro-frontend architecture across candidate and restaurant onboarding portals.",
                    1
            );
            profile.addExperience(exp2);

            // Education
            CandidateEducation edu1 = new CandidateEducation(
                    profile,
                    "National Institute of Technology Karnataka (NITK)",
                    "Bachelor of Technology",
                    "Computer Science & Engineering",
                    "Surathkal, Karnataka",
                    "2015",
                    "2019",
                    false,
                    "8.8 CGPA",
                    0
            );
            profile.addEducation(edu1);

            // Skills
            profile.addSkill(new CandidateSkill(profile, "Java", "Expert", 5));
            profile.addSkill(new CandidateSkill(profile, "Spring Boot", "Expert", 5));
            profile.addSkill(new CandidateSkill(profile, "React.js", "Advanced", 5));
            profile.addSkill(new CandidateSkill(profile, "TypeScript", "Advanced", 4));
            profile.addSkill(new CandidateSkill(profile, "PostgreSQL", "Advanced", 5));
            profile.addSkill(new CandidateSkill(profile, "Docker & Kubernetes", "Intermediate", 3));
            profile.addSkill(new CandidateSkill(profile, "Distributed Systems", "Advanced", 4));

            // Certifications
            CandidateCertification cert1 = new CandidateCertification(
                    profile,
                    "AWS Certified Solutions Architect – Associate",
                    "Amazon Web Services",
                    "May 2023",
                    "May 2026",
                    "AWS-PSA-90214",
                    "https://aws.amazon.com/verification"
            );
            profile.addCertification(cert1);

            candidateProfileRepository.save(profile);
            log.info("Default candidate profile seeded for: {}", email);
        }

        return candidate;
    }

    private void seedResumes(User candidate) {
        if (candidateResumeRepository.countByCandidate(candidate) == 0) {
            CandidateResume r1 = new CandidateResume(
                    candidate,
                    "Full-Stack Core Resume (2026)",
                    "Aman_Sharma_FullStack.pdf",
                    "/uploads/resumes/aman_sharma_fullstack.pdf",
                    424288L,
                    true
            );
            candidateResumeRepository.save(r1);

            CandidateResume r2 = new CandidateResume(
                    candidate,
                    "Cloud & Distributed Systems Specialist",
                    "Aman_Sharma_DistributedSystems.pdf",
                    "/uploads/resumes/aman_sharma_dist_systems.pdf",
                    389120L,
                    false
            );
            candidateResumeRepository.save(r2);
            log.info("Default resumes seeded for: {}", candidate.getEmail());
        }
    }

    private void seedEmployersAndJobs() {
        // 1. Stripe
        seedEmployerWithCompany(
                "recruiter@stripe.com", "David", "Miller", "+14155550199",
                "Stripe",
                "https://images.unsplash.com/photo-1559526324-4b87b5e36e44",
                "Financial Technology",
                "5001-10000 employees",
                "Stripe is a financial infrastructure platform for businesses. Millions of companies—from the world's largest enterprises to the most ambitious startups—use Stripe to accept payments, grow their revenue, and accelerate new business opportunities.",
                "San Francisco & Bengaluru",
                "https://stripe.com",
                "careers@stripe.com",
                List.of(
                        new JobSeed(
                                "Staff Distributed Systems Engineer",
                                "Full-time (Hybrid)",
                                "Core Infrastructure",
                                "Staff Engineer",
                                2,
                                "Join the team designing the global financial engine powering hundreds of billions in transaction volume.\n\nKey Responsibilities:\n• Build fault-tolerant distributed transaction primitives with zero data loss guarantees.\n• Scale low-latency storage layers and multi-region replication protocols.\n• Drive architectural decisions across payment rail interfaces.\n\nQualifications:\n• 7+ years building high-throughput distributed systems in Java, Go, or C++.\n• Deep expertise in database internals, consensus protocols, and reliability engineering.",
                                RequirementStatus.POSTED,
                                0,
                                HiringType.DIRECT_HIRING,
                                "https://stripe.com/jobs/staff-infra",
                                PostingTarget.DIRECT_CANDIDATES
                        ),
                        new JobSeed(
                                "Senior Payments Platform Architect",
                                "Full-time (Remote)",
                                "Platform Engineering",
                                "Senior Architect",
                                1,
                                "Architect modern payment gateway integrations across APAC and EMEA corridors.\n\nKey Responsibilities:\n• Define unified developer APIs and resilient webhook delivery subsystems.\n• Partner with banking partners and regulatory bodies on secure ledgering.\n• Mentor senior engineers on distributed consistency patterns.\n\nQualifications:\n• 5+ years building payment systems, banking integrations, or mission-critical APIs.",
                                RequirementStatus.POSTED,
                                2,
                                HiringType.HIRE_WITH_TALENTHIVE,
                                null,
                                PostingTarget.DIRECT_CANDIDATES
                        )
                )
        );

        // 2. Spotify
        seedEmployerWithCompany(
                "talent@spotify.com", "Elena", "Rostova", "+46855501432",
                "Spotify",
                "https://images.unsplash.com/photo-1614680376593-902f749f7ffc",
                "Audio & Media Streaming",
                "5001-10000 employees",
                "Spotify is the world's most popular audio streaming subscription service with a community of over 600 million users across 180+ markets.",
                "Stockholm & London",
                "https://spotify.com",
                "jobs@spotify.com",
                List.of(
                        new JobSeed(
                                "Senior Frontend Architect (Web Player)",
                                "Full-time (Remote)",
                                "Client Experience",
                                "Senior Frontend Engineer",
                                3,
                                "Lead the evolution of Spotify's Web Player experience used by hundreds of millions of music and podcast lovers.\n\nKey Responsibilities:\n• Architect modular, accessible React and Web Audio components.\n• Optimize bundle sizes, client memory footprints, and frame rates across browser engines.\n• Partner with design and data science teams to launch personalized playback surfaces.\n\nQualifications:\n• 5+ years modern frontend development with React, TypeScript, and Web APIs.\n• Proven mastery of performance profiling and client state synchronization.",
                                RequirementStatus.POSTED,
                                1,
                                HiringType.DIRECT_HIRING,
                                "https://lifeatspotify.com/jobs"
                        ),
                        new JobSeed(
                                "Data Engineering Lead (Discovery Engine)",
                                "Full-time (Hybrid)",
                                "Recommendation Systems",
                                "Engineering Lead",
                                1,
                                "Build real-time ML feature pipelines feeding Discover Weekly and personalized home recommendations.\n\nQualifications:\n• Experience with Spark, Flink, Kafka, and large-scale data lakehouses.",
                                RequirementStatus.POSTED,
                                4,
                                HiringType.HIRE_WITH_TALENTHIVE,
                                null
                        )
                )
        );

        // 3. Linear
        seedEmployerWithCompany(
                "careers@linear.app", "Marcus", "Vance", "+15553214567",
                "Linear",
                "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe",
                "Software & DevTools",
                "51-200 employees",
                "Linear is the purpose-built tool for planning and building products. Streamline issues, sprints, and product roadmaps with unmatched speed and polish.",
                "San Francisco & Remote",
                "https://linear.app",
                "contact@linear.app",
                List.of(
                        new JobSeed(
                                "Senior Systems & Sync Engineer",
                                "Full-time (Remote)",
                                "Core Sync Engine",
                                "Senior Software Engineer",
                                2,
                                "Help us build the world's fastest issue tracking and project planning system with real-time local-first sync.\n\nKey Responsibilities:\n• Advance client-side SQLite replication and WebSocket synchronization protocols.\n• Design ultra-fast optimistic mutations with conflict-free resolution.\n• Collaborate directly with product designers on zero-latency interactions.\n\nQualifications:\n• Strong command of TypeScript, WebSockets, reactive architectures, and distributed state.",
                                RequirementStatus.POSTED,
                                2,
                                HiringType.RECRUITER_LED,
                                null
                        )
                )
        );

        // 4. Zerodha
        seedEmployerWithCompany(
                "tech@zerodha.com", "Karthik", "Nair", "+918040402020",
                "Zerodha",
                "https://images.unsplash.com/photo-1590283603385-17ffb3a7f29f",
                "FinTech & Capital Markets",
                "1001-5000 employees",
                "Zerodha is India's largest retail stockbroker, empowering over 12 million clients executing billions of rupees in daily turnover on Kite.",
                "Bengaluru, India",
                "https://zerodha.com",
                "careers@zerodha.com",
                List.of(
                        new JobSeed(
                                "High-Frequency Trading Platform Engineer",
                                "Full-time (On-site)",
                                "Exchange Gateways & SRE",
                                "Platform Engineer",
                                2,
                                "Maintain and expand ultra-low-latency order management and market data feeds interfacing with NSE and BSE.\n\nKey Responsibilities:\n• Optimize Go and C++ trading gateways down to microsecond execution.\n• Design resilient fallback mechanisms and memory-efficient ring buffers.\n• Write clean, pragmatic code with zero bloat and minimal third-party dependencies.\n\nQualifications:\n• Solid knowledge of Linux networking (epoll, TCP tuning) and concurrency primitives.",
                                RequirementStatus.POSTED,
                                3,
                                HiringType.DIRECT_HIRING,
                                "https://careers.zerodha.com"
                        )
                )
        );

        // 5. Chanel Global
        seedEmployerWithCompany(
                "sarah.j@chanel.com", "Sarah", "Jenkins", "+33123456789",
                "Chanel Global",
                "https://images.unsplash.com/photo-1542744094-3a31f272c490",
                "Fashion & Luxury",
                "501-1000 employees",
                "Leading global luxury fashion house crafting iconic haute couture, ready-to-wear fashion, luxury fragrances, and cutting-edge digital experiences.",
                "Paris, France",
                "https://www.chanel.com",
                "careers@chanel.com",
                List.of(
                        new JobSeed(
                                "Senior Omnichannel Experience Engineer",
                                "Full-time (Hybrid)",
                                "Digital Engineering",
                                "Senior Full Stack Engineer",
                                2,
                                "Join our digital transformation team in Paris to craft bespoke digital experiences for global luxury boutiques.\n\nKey Responsibilities:\n• Deliver high-fidelity, responsive client portals in React and Next.js.\n• Build robust Spring Boot microservices interfacing with global boutique inventories.\n• Ensure pristine aesthetics, performance, and internationalization.",
                                RequirementStatus.POSTED,
                                1,
                                HiringType.HIRE_WITH_TALENTHIVE,
                                null,
                                PostingTarget.FOR_TALENTHIVE
                        ),
                        new JobSeed(
                                "Lead UI/UX Product Designer",
                                "Full-time (Remote)",
                                "Creative & Brand Experience",
                                "Lead Product Designer",
                                1,
                                "Define the visual design language for private client digital services.\n\nQualifications:\n• 5+ years in digital product design with a standout portfolio.\n• Mastery of Figma, typography, and motion design.",
                                RequirementStatus.POSTED,
                                3,
                                HiringType.HIRE_WITH_TALENTHIVE,
                                null,
                                PostingTarget.BOTH
                        )
                )
        );

        // 6. Apex AI Systems (Pending Verification for Admin demo)
        seedEmployerWithCompany(
                "founder@apexai.io", "Devin", "Chen", "+14155550987",
                "Apex AI Systems",
                "https://images.unsplash.com/photo-1535378917042-10a22c95931a",
                "Artificial Intelligence & Agents",
                "11-50 employees",
                "Apex AI builds autonomous reasoning agents for enterprise code intelligence and production infrastructure debugging.",
                "San Francisco, CA",
                "https://apexai.io",
                "careers@apexai.io",
                List.of(
                        new JobSeed(
                                "Founding AI Systems & Inference Engineer",
                                "Full-time (On-site)",
                                "Core Research",
                                "Staff AI Engineer",
                                2,
                                "Architect low-latency speculative decoding engines and distributed tensor-parallel inference kernels.\n\nKey Responsibilities:\n• Optimize vLLM and TensorRT-LLM serving pipelines.\n• Build resilient speculative decoding heuristics for multi-turn code generation.",
                                RequirementStatus.POSTED,
                                0,
                                HiringType.HIRE_WITH_TALENTHIVE,
                                null
                        )
                ),
                "PENDING"
        );
    }

    private void seedEmployerWithCompany(String email, String firstName, String lastName, String phone,
                                         String companyName, String logoUrl, String industry, String companySize,
                                         String description, String headquarters, String website, String contactEmail,
                                         List<JobSeed> jobs) {
        seedEmployerWithCompany(email, firstName, lastName, phone, companyName, logoUrl, industry, companySize,
                description, headquarters, website, contactEmail, jobs, "VERIFIED");
    }

    private void seedEmployerWithCompany(String email, String firstName, String lastName, String phone,
                                         String companyName, String logoUrl, String industry, String companySize,
                                         String description, String headquarters, String website, String contactEmail,
                                         List<JobSeed> jobs, String verificationStatus) {
        final String cleanEmail = email.trim().toLowerCase();
        User employer = userRepository.findByEmailIgnoreCase(cleanEmail).orElse(null);
        if (employer == null) {
            try {
                User newEmployer = new User(
                        cleanEmail,
                        passwordEncoder.encode("Password123!"),
                        firstName,
                        lastName,
                        phone,
                        Role.EMPLOYER
                );
                newEmployer.setStatus(UserStatus.ACTIVE);
                employer = userRepository.save(newEmployer);
                log.info("Employer account created: {}", cleanEmail);
            } catch (Exception ex) {
                employer = userRepository.findByEmailIgnoreCase(cleanEmail).orElse(null);
            }
        }
        if (employer == null) {
            log.warn("Could not retrieve or create employer for email: {}", cleanEmail);
            return;
        }

        CompanyProfile profile = companyProfileRepository.findByEmployer(employer).orElse(null);
        if (profile == null) {
            profile = new CompanyProfile(
                    employer,
                    companyName,
                    logoUrl,
                    industry,
                    companySize,
                    description,
                    headquarters,
                    website,
                    contactEmail,
                    phone
            );
            profile.setVerificationStatus(verificationStatus != null ? verificationStatus : "VERIFIED");
            profile = companyProfileRepository.save(profile);
            log.info("Company profile created: {}", companyName);
        }

        if (requirementRepository.countByCompanyProfileIdAndDeletedFalse(profile.getId()) == 0) {
            for (JobSeed js : jobs) {
                WorkforceRequirement req = new WorkforceRequirement(
                        profile,
                        js.title,
                        js.jobType,
                        js.department,
                        js.designation,
                        js.openings,
                        js.description,
                        js.status
                );
                req.setPostedAt(Instant.now().minusSeconds(js.daysAgo * 86400L));
                if (js.hiringType != null) {
                    req.setHiringType(js.hiringType);
                }
                if (js.postingTarget != null) {
                    req.setPostingTarget(js.postingTarget);
                }
                if (js.externalApplyUrl != null) {
                    req.setExternalApplyUrl(js.externalApplyUrl);
                }
                requirementRepository.save(req);
            }
            log.info("Seeded {} jobs for {}", jobs.size(), companyName);
        }
    }

    private void seedApplicationsAndSavedJobs(User candidate) {
        if (candidate == null) return;
        CandidateProfile candProfile = candidateProfileRepository.findByCandidate(candidate).orElse(null);

        var allJobs = requirementRepository.findByDeletedFalseOrderByCreatedAtDesc();
        if (allJobs.isEmpty()) return;

        // Find specific jobs to apply and save
        WorkforceRequirement chanelJob = allJobs.stream()
                .filter(j -> j.getTitle().contains("Omnichannel") || j.getTitle().contains("Full-Stack"))
                .findFirst().orElse(allJobs.get(0));

        WorkforceRequirement spotifyJob = allJobs.stream()
                .filter(j -> j.getTitle().contains("Web Player"))
                .findFirst().orElse(allJobs.size() > 1 ? allJobs.get(1) : allJobs.get(0));

        WorkforceRequirement stripeJob = allJobs.stream()
                .filter(j -> j.getTitle().contains("Distributed Systems"))
                .findFirst().orElse(null);

        WorkforceRequirement linearJob = allJobs.stream()
                .filter(j -> j.getTitle().contains("Sync Engineer"))
                .findFirst().orElse(null);

        WorkforceRequirement zerodhaJob = allJobs.stream()
                .filter(j -> j.getTitle().contains("Trading Platform"))
                .findFirst().orElse(null);

        // Seed Applications
        if (!applicationRepository.existsByCandidateAndJob(candidate, chanelJob)) {
            JobApplication app1 = new JobApplication(candidate, chanelJob);
            app1.setCandidateFullName(candidate.getFirstName() + " " + candidate.getLastName());
            app1.setCandidateEmail(candidate.getEmail());
            app1.setCandidatePhone(candidate.getPhone());
            app1.setCandidateHeadline(candProfile != null ? candProfile.getHeadline() : "Senior Full-Stack Engineer");
            app1.setYearsOfExperience(candProfile != null ? candProfile.getYearsOfExperience() : 5);
            app1.setExpectedSalary(2400000L);
            app1.setExpectedSalaryCurrency("INR");
            app1.setNoticePeriod("30 Days");
            app1.setResumeFileName("Aman_Sharma_FullStack.pdf");
            app1.setCoverNote("Excited to apply! I bring 5 years of experience building resilient microservices and high-fidelity React interfaces.");
            app1.setStatus(ApplicationStatus.INTERVIEW_SCHEDULED);
            app1.setReviewedAt(Instant.now().minusSeconds(86400));
            app1.setInterviewScheduledAt(Instant.now().plusSeconds(172800)); // in 2 days
            app1.setInterviewType(InterviewType.VIDEO);
            app1.setMeetingLink("https://meet.google.com/xyz-thiv-rec");
            app1.setInterviewerName("Sarah Jenkins (Head of Talent Acquisition)");
            app1.setInterviewNotes("We were very impressed by your background! Let's discuss your distributed systems and UI architecture experience.");
            app1.setCandidateInterviewStatus(CandidateInterviewStatus.PENDING);
            app1.setEmployerFeedback("Shortlisted for Round 1 Technical & Culture Discussion.");

            applicationRepository.save(app1);
            log.info("Seeded interview application for Chanel");
        }

        if (!applicationRepository.existsByCandidateAndJob(candidate, spotifyJob)) {
            JobApplication app2 = new JobApplication(candidate, spotifyJob);
            app2.setCandidateFullName(candidate.getFirstName() + " " + candidate.getLastName());
            app2.setCandidateEmail(candidate.getEmail());
            app2.setCandidatePhone(candidate.getPhone());
            app2.setCandidateHeadline(candProfile != null ? candProfile.getHeadline() : "Senior Full-Stack Engineer");
            app2.setYearsOfExperience(candProfile != null ? candProfile.getYearsOfExperience() : 5);
            app2.setExpectedSalary(2400000L);
            app2.setExpectedSalaryCurrency("INR");
            app2.setNoticePeriod("30 Days");
            app2.setResumeFileName("Aman_Sharma_FullStack.pdf");
            app2.setCoverNote("Passionate about audio technology and web client architecture.");
            app2.setStatus(ApplicationStatus.SHORTLISTED);
            app2.setReviewedAt(Instant.now().minusSeconds(43200));
            app2.setEmployerFeedback("Profile reviewed by Elena Rostova. Excellent frontend background; shortlisted for engineering manager review.");

            applicationRepository.save(app2);
            log.info("Seeded shortlisted application for Spotify");
        }

        // Seed Saved Jobs
        if (linearJob != null && !savedJobRepository.existsByCandidateAndJob(candidate, linearJob)) {
            SavedJob s1 = new SavedJob(candidate, linearJob, "Exceptional sync engine architecture. Review local-first SQLite sync before applying.");
            savedJobRepository.save(s1);
        }

        if (stripeJob != null && !savedJobRepository.existsByCandidateAndJob(candidate, stripeJob)) {
            SavedJob s2 = new SavedJob(candidate, stripeJob, "High-throughput financial rails. Connect with NITK alumni working at Stripe India.");
            savedJobRepository.save(s2);
        }

        if (zerodhaJob != null && !savedJobRepository.existsByCandidateAndJob(candidate, zerodhaJob)) {
            SavedJob s3 = new SavedJob(candidate, zerodhaJob, "Low-latency C++/Go trading systems. Practice concurrency primitives and epoll.");
            savedJobRepository.save(s3);
        }
    }

    private void seedNotifications(User candidate) {
        if (candidate == null) return;
        if (notificationRepository.countByRecipientAndIsReadFalse(candidate) == 0) {
            notificationRepository.save(new Notification(
                    candidate,
                    "Interview Scheduled: Sarah Jenkins (Chanel Global)",
                    "Chanel Global invited you to a Video Interview for Senior Omnichannel Experience Engineer on Google Meet. Please review and confirm your availability.",
                    "INTERVIEW_REQUEST",
                    1L,
                    "APPLICATION"
            ));

            notificationRepository.save(new Notification(
                    candidate,
                    "Application Shortlisted: Spotify",
                    "Congratulations! Elena Rostova at Spotify has shortlisted your application for Senior Frontend Architect (Web Player).",
                    "APPLICATION_STATUS",
                    2L,
                    "APPLICATION"
            ));

            notificationRepository.save(new Notification(
                    candidate,
                    "Recruiter Viewed Your Profile: Stripe",
                    "David Miller, Lead Technical Recruiter at Stripe, viewed your candidate profile for Staff Distributed Systems Engineer.",
                    "PROFILE_VIEW",
                    null,
                    "PROFILE"
            ));
            log.info("Seeded initial notifications for {}", candidate.getEmail());
        }
    }

    private static class JobSeed {
        String title;
        String jobType;
        String department;
        String designation;
        int openings;
        String description;
        RequirementStatus status;
        int daysAgo;
        HiringType hiringType;
        String externalApplyUrl;
        PostingTarget postingTarget;

        JobSeed(String title, String jobType, String department, String designation, int openings, String description, RequirementStatus status, int daysAgo, HiringType hiringType, String externalApplyUrl, PostingTarget postingTarget) {
            this.title = title;
            this.jobType = jobType;
            this.department = department;
            this.designation = designation;
            this.openings = openings;
            this.description = description;
            this.status = status;
            this.daysAgo = daysAgo;
            this.hiringType = hiringType != null ? hiringType : HiringType.HIRE_WITH_TALENTHIVE;
            this.externalApplyUrl = externalApplyUrl;
            this.postingTarget = postingTarget != null ? postingTarget : PostingTarget.BOTH;
        }

        JobSeed(String title, String jobType, String department, String designation, int openings, String description, RequirementStatus status, int daysAgo, HiringType hiringType, String externalApplyUrl) {
            this(title, jobType, department, designation, openings, description, status, daysAgo, hiringType, externalApplyUrl, PostingTarget.BOTH);
        }

        JobSeed(String title, String jobType, String department, String designation, int openings, String description, RequirementStatus status, int daysAgo) {
            this(title, jobType, department, designation, openings, description, status, daysAgo, HiringType.HIRE_WITH_TALENTHIVE, null);
        }
    }
}
