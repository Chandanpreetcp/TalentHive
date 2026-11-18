// Centralized Learning, Training, and Internships data and persistence service for TalentHive

const STORAGE_KEYS = {
  INTERNSHIP_APPLICATIONS: 'talenthive_internship_applications',
  TRAINING_ENROLLMENTS: 'talenthive_training_enrollments',
  COURSE_ENROLLMENTS: 'talenthive_course_enrollments',
};

// Initial Internships Catalog across multiple fields
export const INITIAL_INTERNSHIPS = [
  {
    id: 'intern-1',
    title: 'Software Engineering Intern (Distributed Systems)',
    company: 'TalentHive Labs',
    field: 'Software Engineering',
    stipendType: 'PAID',
    stipendAmount: '$1,800/mo',
    duration: '3 Months',
    workMode: 'Remote',
    location: 'Remote (US / Europe / India)',
    openings: 4,
    deadline: 'Rolling Admission',
    description: 'Work directly alongside core infrastructure engineers building low-latency indexing and real-time streaming engines on Kubernetes and PostgreSQL.',
    requirements: [
      'Strong foundations in Java, Go, or Rust',
      'Understanding of concurrent systems and REST/gRPC APIs',
      'Eagerness to write clean, unit-tested production code',
    ],
    perks: ['1:1 mentorship from Principal Engineers', 'Full-time conversion opportunity', 'Stipend + learning budget'],
    postedAt: '2026-11-10',
  },
  {
    id: 'intern-2',
    title: 'AI & Inference Research Intern',
    company: 'Apex AI Systems',
    field: 'Data & AI',
    stipendType: 'PAID',
    stipendAmount: '$2,200/mo',
    duration: '6 Months',
    workMode: 'Hybrid',
    location: 'San Francisco, CA',
    openings: 2,
    deadline: 'Dec 15, 2026',
    description: 'Assist in bench-marking speculative decoding, GPU memory footprint optimizations, and evaluating open-weights LLMs for enterprise automation.',
    requirements: [
      'Proficiency in Python and PyTorch / vLLM',
      'Solid math background in linear algebra and probability',
      'Experience with transformer architectures',
    ],
    perks: ['Co-authorship on tech whitepapers', 'Dedicated NVIDIA GPU cluster access', 'High conversion rate to full-time'],
    postedAt: '2026-11-12',
  },
  {
    id: 'intern-3',
    title: 'Product Design & UI/UX Intern',
    company: 'Linear Design Guild',
    field: 'Design & Creative',
    stipendType: 'PAID',
    stipendAmount: '$1,500/mo',
    duration: '3 Months',
    workMode: 'Remote',
    location: 'Remote',
    openings: 3,
    deadline: 'Rolling Admission',
    description: 'Design intuitive workflows, high-fidelity interaction prototypes, and component library tokens for candidate and recruiter experience.',
    requirements: [
      'Strong portfolio demonstrating typography, layout, and component architecture in Figma',
      'Understanding of accessibility and design token pipelines',
      'Basic knowledge of HTML/CSS is a plus',
    ],
    perks: ['Mentorship from senior product designers', 'Real product features shipped to thousands of users'],
    postedAt: '2026-11-11',
  },
  {
    id: 'intern-4',
    title: 'Data Analytics & Growth Intern',
    company: 'Spotify Media Lab',
    field: 'Data & AI',
    stipendType: 'PAID',
    stipendAmount: '$1,600/mo',
    duration: '4 Months',
    workMode: 'Hybrid',
    location: 'Bengaluru, India',
    openings: 3,
    deadline: 'Nov 30, 2026',
    description: 'Build cohort retention analysis models, run SQL queries on snowflake, and design executive dashboards tracking platform engagement.',
    requirements: [
      'Proficiency in SQL and Python (pandas, matplotlib)',
      'Experience building visualization reports in Metabase or Tableau',
      'Curiosity about marketplace dynamics and funnel conversion',
    ],
    perks: ['Premium subscription benefits', 'Exposure to global analytics team'],
    postedAt: '2026-11-09',
  },
  {
    id: 'intern-5',
    title: 'Open Source Community Fellow (Academic Credit)',
    company: 'TalentHive Foundation',
    field: 'Software Engineering',
    stipendType: 'UNPAID',
    stipendAmount: 'University Credit / Certificate',
    duration: '3 Months',
    workMode: 'Remote',
    location: 'Global Remote',
    openings: 10,
    deadline: 'Open Year-Round',
    description: 'Contribute to public developer tooling, documentation, and open source SDKs under the guidance of platform maintainers. Perfect for students seeking university credit and GitHub contributions.',
    requirements: [
      'Familiarity with Git and GitHub pull requests',
      'Desire to learn open-source collaboration best practices',
      'Available 10-15 hours per week',
    ],
    perks: ['Verified TalentHive Fellowship Certificate', 'Letter of recommendation upon completion', 'LinkedIn endorsement'],
    postedAt: '2026-11-05',
  },
  {
    id: 'intern-6',
    title: 'Product Management Fellow',
    company: 'Stripe Fintech',
    field: 'Product & Business',
    stipendType: 'PAID',
    stipendAmount: '$2,000/mo',
    duration: '6 Months',
    workMode: 'Hybrid',
    location: 'San Francisco & London',
    openings: 2,
    deadline: 'Dec 01, 2026',
    description: 'Own user research sprints, write clear PRDs, prioritize feature backlogs, and collaborate with engineering on developer checkout APIs.',
    requirements: [
      'Strong written communication and structured analytical thinking',
      'Demonstrated passion for technology products and user psychology',
      'Ability to translate complex technical constraints into simple specs',
    ],
    perks: ['Direct executive exposure', 'Comprehensive mentorship', 'Competitive stipend'],
    postedAt: '2026-11-13',
  },
  {
    id: 'intern-7',
    title: 'Finance & Venture Research Intern',
    company: 'Alpha Capital Partners',
    field: 'Finance & Operations',
    stipendType: 'PAID',
    stipendAmount: '$1,400/mo',
    duration: '3 Months',
    workMode: 'On-site',
    location: 'Mumbai, India',
    openings: 2,
    deadline: 'Dec 10, 2026',
    description: 'Perform financial modeling, research emerging tech sectors, and draft investment committee memos on workforce tech and AI infrastructure startups.',
    requirements: [
      'Background in Finance, Economics, or Commerce',
      'Proficiency in Excel / financial statements modeling',
      'Keen eye for detail and market research',
    ],
    perks: ['Exposure to live deal flows', 'Letter of recommendation from Managing Partners'],
    postedAt: '2026-11-14',
  },
];

// Initial Trainings Catalog (Cohort-based, structured modules with interactive progress)
export const INITIAL_TRAININGS = [
  {
    id: 'train-1',
    title: 'Full-Stack Distributed Systems Masterclass',
    instructor: 'Dr. Marcus Vance (ex-Google, TalentHive Lead)',
    field: 'Software Engineering',
    pricingType: 'PAID',
    price: '$149',
    durationWeeks: 6,
    format: 'Cohort Bootcamp + Live Labs',
    level: 'Intermediate to Advanced',
    description: 'A deep-dive technical cohort covering concurrent system design, Spring Boot 3 reactive architectures, Apache Kafka event streams, and production deployment on Kubernetes.',
    curriculum: [
      { id: 'm1', title: 'Week 1: High-Throughput HTTP & RPC Architecture', hours: '6 hrs', topics: ['REST vs gRPC', 'HTTP/2 multiplexing', 'Netty event loops'] },
      { id: 'm2', title: 'Week 2: Database Concurrency & MVCC in PostgreSQL', hours: '8 hrs', topics: ['ACID isolation levels', 'Deadlock resolution', 'Connection pooling at scale'] },
      { id: 'm3', title: 'Week 3: Event-Driven Systems with Apache Kafka', hours: '8 hrs', topics: ['Partitions & consumer groups', 'Idempotent producers', 'Exactly-once semantics'] },
      { id: 'm4', title: 'Week 4: Distributed Caching with Redis Clusters', hours: '5 hrs', topics: ['Cache stampede protection', 'Consistent hashing', 'Write-through vs write-behind'] },
      { id: 'm5', title: 'Week 5: Container Orchestration & Docker/K8s', hours: '7 hrs', topics: ['Pod topologies', 'Ingress controllers', 'ConfigMaps and Secrets'] },
      { id: 'm6', title: 'Week 6: Capstone Project & Distributed Tracing', hours: '10 hrs', topics: ['OpenTelemetry integration', 'Grafana dashboards', 'Final architecture review'] },
    ],
    prerequisites: ['Basic Java or Go knowledge', 'Understanding of Git and SQL'],
    skillsGained: ['Spring Boot', 'Kafka', 'PostgreSQL', 'Docker', 'Kubernetes', 'Distributed Systems'],
  },
  {
    id: 'train-2',
    title: 'Generative AI & LLM Systems Engineering',
    instructor: 'Anya Chen (Inference Architect, Apex AI)',
    field: 'Data & AI',
    pricingType: 'PAID',
    price: '$199',
    durationWeeks: 4,
    format: 'Intensive Technical Cohort',
    level: 'Advanced',
    description: 'Master the end-to-end stack for deploying high-throughput LLMs in production: vLLM speculative decoding, LoRA fine-tuning, vector database pipelines, and agentic workflows.',
    curriculum: [
      { id: 'm1', title: 'Week 1: Transformer Inference & Attention Kernels', hours: '6 hrs', topics: ['FlashAttention-2', 'KV cache memory footprint', 'PagedAttention in vLLM'] },
      { id: 'm2', title: 'Week 2: Efficient Parameter Fine-Tuning (LoRA & QLoRA)', hours: '8 hrs', topics: ['Low-rank adaptation', 'Quantization (AWQ/GPTQ)', 'Evaluation benchmarks'] },
      { id: 'm3', title: 'Week 3: Enterprise RAG Architecture & Hybrid Search', hours: '8 hrs', topics: ['Chunking strategies', 'Vector embeddings', 'BM25 + Dense hybrid reranking'] },
      { id: 'm4', title: 'Week 4: Agentic Frameworks & Production Guardrails', hours: '8 hrs', topics: ['Tool calling patterns', 'Structured output validation', 'Capstone LLM agent deployment'] },
    ],
    prerequisites: ['Python proficiency', 'Basic deep learning concepts'],
    skillsGained: ['PyTorch', 'vLLM', 'Transformers', 'LoRA', 'RAG', 'Agent Systems'],
  },
  {
    id: 'train-3',
    title: 'Modern React 19 & Frontend Architecture',
    instructor: 'Devon Patel (Senior Frontend Architect)',
    field: 'Software Engineering',
    pricingType: 'FREE',
    price: 'Free',
    durationWeeks: 4,
    format: 'Hands-on Coding Cohort',
    level: 'Beginner to Intermediate',
    description: 'Learn modern React 19 paradigms from scratch to enterprise level: React Server Components, Actions, state modeling, performance optimizations, and design system engineering.',
    curriculum: [
      { id: 'm1', title: 'Week 1: Modern Component Foundations & Hooks', hours: '5 hrs', topics: ['useTransition & useDeferredValue', 'State synchronization without useEffect', 'Custom hooks'] },
      { id: 'm2', title: 'Week 2: TypeScript Deep Dive for React Engineers', hours: '6 hrs', topics: ['Generics in components', 'Discriminated unions for UI states', 'Strict type safety'] },
      { id: 'm3', title: 'Week 3: Scalable State & Server Data Mutations', hours: '6 hrs', topics: ['Optimistic UI updates', 'Form Actions in React 19', 'Error boundary strategies'] },
      { id: 'm4', title: 'Week 4: Design Systems & Enterprise Capstone', hours: '8 hrs', topics: ['Compound component pattern', 'Accessibility (a11y)', 'Production build optimization'] },
    ],
    prerequisites: ['HTML, CSS, and modern JavaScript'],
    skillsGained: ['React 19', 'TypeScript', 'State Management', 'Component Architecture', 'Web Performance'],
  },
  {
    id: 'train-4',
    title: 'Cloud Native DevOps & SRE Immersion',
    instructor: 'Vikram Sethi (Principal SRE)',
    field: 'Cloud & Infrastructure',
    pricingType: 'FREE',
    price: 'Free',
    durationWeeks: 5,
    format: 'Cohort Bootcamp + Lab Sandbox',
    level: 'Intermediate',
    description: 'Practical infrastructure automation bootcamp covering Terraform, multi-stage Docker builds, Kubernetes manifests, CI/CD pipelines, and 99.99% uptime engineering.',
    curriculum: [
      { id: 'm1', title: 'Week 1: Linux Internals, Networking & Shell Mastery', hours: '6 hrs', topics: ['Process isolation', 'TCP/IP diagnostics', 'Automated shell pipelines'] },
      { id: 'm2', title: 'Week 2: Docker Multi-Stage Optimization', hours: '6 hrs', topics: ['Layer caching', 'Minimal scratch images', 'Security vulnerability scanning'] },
      { id: 'm3', title: 'Week 3: Infrastructure as Code with Terraform', hours: '7 hrs', topics: ['State locking in S3', 'Modular architecture', 'Dry-runs & plan verification'] },
      { id: 'm4', title: 'Week 4: Production Kubernetes & Helm Charts', hours: '8 hrs', topics: ['ReplicaSets and Deployments', 'ConfigMaps', 'Helm packaging'] },
      { id: 'm5', title: 'Week 5: CI/CD Pipeline Automation & Monitoring', hours: '8 hrs', topics: ['GitHub Actions matrix workflows', 'Prometheus & Alertmanager', 'Zero-downtime rollouts'] },
    ],
    prerequisites: ['Basic command line familiarity'],
    skillsGained: ['Terraform', 'Docker', 'Kubernetes', 'GitHub Actions', 'Prometheus', 'Linux SRE'],
  },
  {
    id: 'train-5',
    title: 'Product Strategy, Discovery & Metrics Cohort',
    instructor: 'Elena Rostova (Head of Product, FinTech)',
    field: 'Product & Business',
    pricingType: 'PAID',
    price: '$99',
    durationWeeks: 4,
    format: 'Case Study & Workshop Cohort',
    level: 'All Levels',
    description: 'Transform from a feature-builder into an outcome-driven Product Leader. Learn user interview syntheses, North Star metrics modeling, monetization strategies, and PRD crafting.',
    curriculum: [
      { id: 'm1', title: 'Week 1: Continuous Customer Discovery & Problem Framing', hours: '5 hrs', topics: ['Jobs to be Done (JTBD)', 'User interview methodologies', 'Opportunity solution trees'] },
      { id: 'm2', title: 'Week 2: North Star Metrics & Funnel Economics', hours: '6 hrs', topics: ['Acquisition, Activation & Retention', 'LTV/CAC economics', 'A/B test design'] },
      { id: 'm3', title: 'Week 3: Writing High-Impact PRDs & Spec Reviews', hours: '6 hrs', topics: ['User stories vs functional requirements', 'Managing trade-offs', 'Engineering alignment'] },
      { id: 'm4', title: 'Week 4: Product Launch Strategy & Stakeholder Pitch', hours: '7 hrs', topics: ['GTM strategy', 'Executive presentation deck', 'Live PRD pitch capstone'] },
    ],
    prerequisites: ['No technical prerequisites required'],
    skillsGained: ['Product Discovery', 'Metrics & KPIs', 'PRD Writing', 'A/B Testing', 'Stakeholder Management'],
  },
];

// Initial Self-Paced Courses Catalog
export const INITIAL_COURSES = [
  {
    id: 'course-1',
    title: 'Deep Learning & Neural Networks Foundations',
    instructor: 'TalentHive AI Faculty',
    field: 'Data & AI',
    pricingType: 'PAID',
    price: '$49',
    duration: '14 Hours (Self-paced)',
    lessonsCount: 8,
    level: 'Intermediate',
    description: 'Understand the mathematical and programmatic fundamentals of modern deep learning: backpropagation, loss surfaces, convolutional layers, transformers, and training optimization.',
    lessons: [
      { id: 'c1-l1', title: '1. Perceptrons, Activations & Forward Pass', duration: '45 mins', type: 'VIDEO' },
      { id: 'c1-l2', title: '2. Gradient Descent & Vectorized Backpropagation', duration: '60 mins', type: 'VIDEO' },
      { id: 'c1-l3', title: '3. Loss Functions & Regularization Techniques', duration: '50 mins', type: 'READING' },
      { id: 'c1-l4', title: '4. Convolutional Neural Networks (CNNs)', duration: '75 mins', type: 'VIDEO' },
      { id: 'c1-l5', title: '5. Recurrent Networks & Sequence Modeling', duration: '60 mins', type: 'VIDEO' },
      { id: 'c1-l6', title: '6. Self-Attention & Transformer Mechanics', duration: '90 mins', type: 'VIDEO' },
      { id: 'c1-l7', title: '7. Training Stability, Schedulers & Optimizers (AdamW)', duration: '60 mins', type: 'PROJECT' },
      { id: 'c1-l8', title: '8. End-to-End Model Evaluation & Final Assessment', duration: '90 mins', type: 'QUIZ' },
    ],
  },
  {
    id: 'course-2',
    title: 'Building Scalable RESTful & GraphQL Microservices',
    instructor: 'TalentHive Engineering Guild',
    field: 'Software Engineering',
    pricingType: 'FREE',
    price: 'Free',
    duration: '10 Hours (Self-paced)',
    lessonsCount: 6,
    level: 'Beginner to Intermediate',
    description: 'Learn modern API engineering practices: schema validation, JWT auth security, rate-limiting, database transactions, and GraphQL resolvers with real-world code examples.',
    lessons: [
      { id: 'c2-l1', title: '1. REST Principles, Idempotency & Status Codes', duration: '45 mins', type: 'VIDEO' },
      { id: 'c2-l2', title: '2. Authentication & Authorization Patterns with JWT', duration: '60 mins', type: 'VIDEO' },
      { id: 'c2-l3', title: '3. Relational Schema Design & Migration Best Practices', duration: '60 mins', type: 'READING' },
      { id: 'c2-l4', title: '4. GraphQL Schema Definition & Resolver Optimization', duration: '75 mins', type: 'VIDEO' },
      { id: 'c2-l5', title: '5. Rate Limiting, Caching & Security Headers', duration: '50 mins', type: 'PROJECT' },
      { id: 'c2-l6', title: '6. Integration Testing & API Benchmark Assessment', duration: '70 mins', type: 'QUIZ' },
    ],
  },
  {
    id: 'course-3',
    title: 'Figma to Code: Design Systems at Enterprise Scale',
    instructor: 'TalentHive Design Guild',
    field: 'Design & Creative',
    pricingType: 'FREE',
    price: 'Free',
    duration: '8 Hours (Self-paced)',
    lessonsCount: 5,
    level: 'All Levels',
    description: 'Bridge the gap between design and front-end engineering. Master Figma variables, auto-layout 5.0, tokens export, and mapping design components to clean React code.',
    lessons: [
      { id: 'c3-l1', title: '1. Auto-Layout 5.0 & Responsive Constraints', duration: '50 mins', type: 'VIDEO' },
      { id: 'c3-l2', title: '2. Establishing Design Tokens (Colors, Elevation, Spacing)', duration: '60 mins', type: 'VIDEO' },
      { id: 'c3-l3', title: '3. Building Accessible UI Component Variants', duration: '60 mins', type: 'READING' },
      { id: 'c3-l4', title: '4. Synchronizing Figma Tokens with CSS Custom Properties', duration: '70 mins', type: 'PROJECT' },
      { id: 'c3-l5', title: '5. Design System Audit & Verification Project', duration: '80 mins', type: 'QUIZ' },
    ],
  },
  {
    id: 'course-4',
    title: 'Python for Quantitative Finance & Risk Modeling',
    instructor: 'Dr. Rajiv Menon (Quant Strategist)',
    field: 'Finance & Operations',
    pricingType: 'PAID',
    price: '$39',
    duration: '12 Hours (Self-paced)',
    lessonsCount: 7,
    level: 'Intermediate',
    description: 'Learn computational finance with Python: timeseries analysis, portfolio optimization (Modern Portfolio Theory), Monte Carlo simulations, and Value at Risk (VaR) calculation.',
    lessons: [
      { id: 'c4-l1', title: '1. Financial Time-Series with NumPy & Pandas', duration: '50 mins', type: 'VIDEO' },
      { id: 'c4-l2', title: '2. Log Returns, Volatility & Correlation Matrices', duration: '60 mins', type: 'VIDEO' },
      { id: 'c4-l3', title: '3. Efficient Frontier & Sharpe Ratio Optimization', duration: '75 mins', type: 'READING' },
      { id: 'c4-l4', title: '4. Monte Carlo Simulations for Derivative Pricing', duration: '80 mins', type: 'VIDEO' },
      { id: 'c4-l5', title: '5. Value at Risk (VaR) & Historical Simulation', duration: '65 mins', type: 'PROJECT' },
      { id: 'c4-l6', title: '6. Backtesting Quantitative Strategies on Real Data', duration: '70 mins', type: 'PROJECT' },
      { id: 'c4-l7', title: '7. Comprehensive Quantitative Capstone Project', duration: '90 mins', type: 'QUIZ' },
    ],
  },
  {
    id: 'course-5',
    title: 'PostgreSQL Internals, Indexing & Query Tuning',
    instructor: 'TalentHive Database Systems Team',
    field: 'Software Engineering',
    pricingType: 'FREE',
    price: 'Free',
    duration: '9 Hours (Self-paced)',
    lessonsCount: 5,
    level: 'Intermediate to Advanced',
    description: 'Demystify how PostgreSQL executes queries under the hood: B-Tree vs GIN indexes, EXPLAIN (ANALYZE, BUFFERS), vacuuming, bloat prevention, and lock optimization.',
    lessons: [
      { id: 'c5-l1', title: '1. PostgreSQL Storage Engine: Heaps, Pages & Tuples', duration: '55 mins', type: 'VIDEO' },
      { id: 'c5-l2', title: '2. Mastering EXPLAIN ANALYZE & Query Execution Plans', duration: '70 mins', type: 'VIDEO' },
      { id: 'c5-l3', title: '3. Index Types: B-Tree, BRIN, GIN & Partial Indexes', duration: '65 mins', type: 'READING' },
      { id: 'c5-l4', title: '4. Concurrency, Locks & Row-Level Locking Patterns', duration: '60 mins', type: 'PROJECT' },
      { id: 'c5-l5', title: '5. Index Optimization & Slow Query Tuning Capstone', duration: '80 mins', type: 'QUIZ' },
    ],
  },
  {
    id: 'course-6',
    title: 'Executive Product Leadership & Go-To-Market',
    instructor: 'Sarah Jenkins (VP Strategy)',
    field: 'Product & Business',
    pricingType: 'PAID',
    price: '$69',
    duration: '11 Hours (Self-paced)',
    lessonsCount: 6,
    level: 'All Levels',
    description: 'Learn how elite product leaders take software products from 0 to 1 and 1 to 100: pricing tier architecture, enterprise sales enablement, CAC payback, and customer retention.',
    lessons: [
      { id: 'c6-l1', title: '1. Product-Market Fit Signals & Quantitative Surveys', duration: '50 mins', type: 'VIDEO' },
      { id: 'c6-l2', title: '2. Pricing Model Design: Freemium vs Seat-Based vs Usage', duration: '65 mins', type: 'VIDEO' },
      { id: 'c6-l3', title: '3. Go-To-Market (GTM) Playbooks: PLG vs Enterprise Sales', duration: '70 mins', type: 'READING' },
      { id: 'c6-l4', title: '4. Cohort Retention Curves & Net Dollar Retention (NDR)', duration: '60 mins', type: 'VIDEO' },
      { id: 'c6-l5', title: '5. Designing Executive Product Roadmaps & Tradeoffs', duration: '65 mins', type: 'PROJECT' },
      { id: 'c6-l6', title: '6. Capstone: Complete GTM Launch Blueprint', duration: '90 mins', type: 'QUIZ' },
    ],
  },
];

// Helper Functions for LocalStorage Persistence
export const learningService = {
  // Internships
  getInternships: () => {
    return INITIAL_INTERNSHIPS;
  },

  getInternshipApplications: (userEmail) => {
    try {
      if (typeof window === 'undefined' || !window.localStorage) return [];
      const data = localStorage.getItem(`${STORAGE_KEYS.INTERNSHIP_APPLICATIONS}_${userEmail || 'anon'}`);
      if (!data) return [];
      const parsed = JSON.parse(data);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  },

  applyForInternship: (userEmail, internshipId, applicationData) => {
    try {
      const existing = learningService.getInternshipApplications(userEmail);
      const internship = INITIAL_INTERNSHIPS.find(i => i.id === internshipId);
      const newApp = {
        id: `app_${Date.now()}`,
        internshipId,
        internshipTitle: internship?.title || 'Internship Position',
        company: internship?.company || 'TalentHive',
        field: internship?.field || 'Engineering',
        stipendAmount: internship?.stipendAmount || 'Competitive',
        appliedAt: new Date().toISOString(),
        status: 'APPLIED',
        coverNote: applicationData.coverNote || '',
        resumeFileName: applicationData.resumeFileName || 'Default_Resume.pdf',
      };
      const updated = [newApp, ...existing.filter(a => a.internshipId !== internshipId)];
      localStorage.setItem(`${STORAGE_KEYS.INTERNSHIP_APPLICATIONS}_${userEmail || 'anon'}`, JSON.stringify(updated));
      return { success: true, application: newApp };
    } catch (err) {
      console.error('Error applying for internship:', err);
      return { success: false, error: err.message };
    }
  },

  // Trainings
  getTrainings: () => {
    return INITIAL_TRAININGS;
  },

  getTrainingEnrollments: (userEmail) => {
    try {
      if (typeof window === 'undefined' || !window.localStorage) return {};
      const data = localStorage.getItem(`${STORAGE_KEYS.TRAINING_ENROLLMENTS}_${userEmail || 'anon'}`);
      if (!data) return {};
      const parsed = JSON.parse(data);
      return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
    } catch {
      return {};
    }
  },

  enrollInTraining: (userEmail, trainingId) => {
    try {
      const enrollments = learningService.getTrainingEnrollments(userEmail);
      if (!enrollments[trainingId]) {
        enrollments[trainingId] = {
          trainingId,
          enrolledAt: new Date().toISOString(),
          completedModules: [],
          progressPercentage: 0,
          isCompleted: false,
          completedAt: null,
          certificateId: `TH-TRN-${Math.floor(100000 + Math.random() * 900000)}`,
        };
        localStorage.setItem(`${STORAGE_KEYS.TRAINING_ENROLLMENTS}_${userEmail || 'anon'}`, JSON.stringify(enrollments));
      }
      return enrollments[trainingId];
    } catch (err) {
      console.error('Error enrolling in training:', err);
      return null;
    }
  },

  toggleTrainingModule: (userEmail, trainingId, moduleId) => {
    try {
      const enrollments = learningService.getTrainingEnrollments(userEmail);
      const enrollment = enrollments[trainingId] || learningService.enrollInTraining(userEmail, trainingId);
      const training = INITIAL_TRAININGS.find(t => t.id === trainingId);
      if (!training) return null;

      const completed = new Set(enrollment.completedModules || []);
      if (completed.has(moduleId)) {
        completed.delete(moduleId);
      } else {
        completed.add(moduleId);
      }

      enrollment.completedModules = Array.from(completed);
      const total = training.curriculum.length;
      const count = enrollment.completedModules.length;
      enrollment.progressPercentage = Math.round((count / total) * 100);

      if (count === total) {
        enrollment.isCompleted = true;
        if (!enrollment.completedAt) enrollment.completedAt = new Date().toISOString();
        if (!enrollment.certificateId) enrollment.certificateId = `TH-TRN-${Math.floor(100000 + Math.random() * 900000)}`;
      } else {
        enrollment.isCompleted = false;
      }

      enrollments[trainingId] = enrollment;
      localStorage.setItem(`${STORAGE_KEYS.TRAINING_ENROLLMENTS}_${userEmail || 'anon'}`, JSON.stringify(enrollments));
      return enrollment;
    } catch (err) {
      console.error('Error toggling training module:', err);
      return null;
    }
  },

  // Courses
  getCourses: () => {
    return INITIAL_COURSES;
  },

  getCourseEnrollments: (userEmail) => {
    try {
      if (typeof window === 'undefined' || !window.localStorage) return {};
      const data = localStorage.getItem(`${STORAGE_KEYS.COURSE_ENROLLMENTS}_${userEmail || 'anon'}`);
      if (!data) return {};
      const parsed = JSON.parse(data);
      return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
    } catch {
      return {};
    }
  },

  enrollInCourse: (userEmail, courseId) => {
    try {
      const enrollments = learningService.getCourseEnrollments(userEmail);
      if (!enrollments[courseId]) {
        enrollments[courseId] = {
          courseId,
          enrolledAt: new Date().toISOString(),
          completedLessons: [],
          progressPercentage: 0,
          isCompleted: false,
          completedAt: null,
          certificateId: `TH-CRS-${Math.floor(100000 + Math.random() * 900000)}`,
        };
        localStorage.setItem(`${STORAGE_KEYS.COURSE_ENROLLMENTS}_${userEmail || 'anon'}`, JSON.stringify(enrollments));
      }
      return enrollments[courseId];
    } catch (err) {
      console.error('Error enrolling in course:', err);
      return null;
    }
  },

  toggleCourseLesson: (userEmail, courseId, lessonId) => {
    try {
      const enrollments = learningService.getCourseEnrollments(userEmail);
      const enrollment = enrollments[courseId] || learningService.enrollInCourse(userEmail, courseId);
      const course = INITIAL_COURSES.find(c => c.id === courseId);
      if (!course) return null;

      const completed = new Set(enrollment.completedLessons || []);
      if (completed.has(lessonId)) {
        completed.delete(lessonId);
      } else {
        completed.add(lessonId);
      }

      enrollment.completedLessons = Array.from(completed);
      const total = course.lessons.length;
      const count = enrollment.completedLessons.length;
      enrollment.progressPercentage = Math.round((count / total) * 100);

      if (count === total) {
        enrollment.isCompleted = true;
        if (!enrollment.completedAt) enrollment.completedAt = new Date().toISOString();
        if (!enrollment.certificateId) enrollment.certificateId = `TH-CRS-${Math.floor(100000 + Math.random() * 900000)}`;
      } else {
        enrollment.isCompleted = false;
      }

      enrollments[courseId] = enrollment;
      localStorage.setItem(`${STORAGE_KEYS.COURSE_ENROLLMENTS}_${userEmail || 'anon'}`, JSON.stringify(enrollments));
      return enrollment;
    } catch (err) {
      console.error('Error toggling course lesson:', err);
      return null;
    }
  },
};

