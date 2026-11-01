export const DATA = {
  personal: {
    name: "Sathish P",
    role: "Full Stack Developer",
    tagline:
      "Building scalable SaaS platforms and real-time applications with clean architecture, performance-driven design, and reliable engineering practices.",
    summary:
      'Full Stack Developer with <strong>3 years of experience</strong> building <strong>scalable web and SaaS applications</strong> using <strong>Angular, React.js, Vue.js, Node.js, Express.js, NestJS, Python and FastAPI</strong>. Proficient in <strong>JavaScript, TypeScript, REST APIs, WebSocket, Multi-Tenant Architecture, and Microservices architecture</strong>. Experienced with <strong>PostgreSQL, MySQL, Redis, Docker, AWS, and CI/CD pipelines</strong>. Delivered high-performance, secure, and scalable solutions across healthcare, attendance, and multi-tenant systems in Agile environments.',
    email: "sathish2001p@gmail.com",
    phone: "+91 6369130069",
    linkedin: "https://www.linkedin.com/in/sathish-p-a15128255/",
    location: "Tamil Nadu, India",
    available: true,
    meta: [
      { icon: "MapPin", label: "Tamil Nadu, India" },
      { icon: "Calendar", label: "3 Years Experience" },
      { icon: "Building2", label: "Mediant Labs · Full Stack Engineer" },
      { icon: "GraduationCap", label: "B.E. ECE · 2023" },
    ],
  },
  skills: {
    frontend: {
      label: "Frontend",
      items: [
        { name: "Vue 3", devicon: "devicon-vuejs-plain colored", version: "v3.4", note: "Composition API, Pinia" },
        { name: "Nuxt.js", devicon: "devicon-nuxtjs-plain colored", version: "v3.x", note: "SSR & SSG" },
        { name: "React.js", devicon: "devicon-react-original colored", version: "v18", note: "Functional components + hooks" },
        { name: "TypeScript", devicon: "devicon-typescript-plain colored", version: "5.x", note: "Strict-mode development" },
        { name: "TailwindCSS", devicon: "devicon-tailwindcss-plain colored", version: "v3", note: "Utility-first styling" },
        { name: "Angular", devicon: "devicon-angular-plain colored", version: "v17+", note: "Enterprise SPA development" },
      ],
    },
    backend: {
      label: "Backend",
      items: [
        { name: "Node.js", devicon: "devicon-nodejs-plain colored", version: "v20 LTS", note: "Runtime environment" },
        { name: "NestJS", devicon: "devicon-nestjs-plain colored", version: "v10", note: "Modular microservices" },
        { name: "FastAPI", devicon: "devicon-fastapi-plain colored", version: "0.109+", note: "Async Python APIs" },
        { name: "Multi-Tenant Architecture", devicon: "devicon-amazonwebservices-plain-wordmark colored", version: "SaaS", note: "Tenant isolation & RBAC" },
        { name: "Express.js", devicon: "devicon-express-original", version: "v4", note: "Minimalist REST APIs" },
        { name: "WebSockets", devicon: "devicon-socketio-original", version: "v4", note: "Real-time bidirectional" },
        { name: "Microservices", devicon: "devicon-apachekafka-original", version: "–", note: "Distributed system design" },
      ],
    },
    database: {
      label: "Database & ORM",
      items: [
        { name: "PostgreSQL", devicon: "devicon-postgresql-plain colored", version: "v15", note: "Primary RDBMS" },
        { name: "MySQL", devicon: "devicon-mysql-plain colored", version: "v8", note: "HR & payroll workloads" },
        { name: "TypeORM", devicon: "devicon-typescript-plain colored", version: "v0.3", note: "ORM + migrations" },
        { name: "SQLAlchemy", devicon: "devicon-python-plain colored", version: "v2", note: "Python SQL toolkit" },
      ],
    },
    cicd: {
      label: "CI/CD & DevOps",
      items: [
        { name: "AWS", devicon: "devicon-amazonwebservices-plain-wordmark colored", version: "–", note: "Cognito, S3, EC2" },
        { name: "Docker", devicon: "devicon-docker-plain colored", version: "v24", note: "Containerised deployment" },
        { name: "GitHub Actions", devicon: "devicon-github-original", version: "–", note: "CI/CD pipelines" },
        { name: "Linux", devicon: "devicon-linux-plain", version: "Ubuntu", note: "Production environment" },
      ],
    },
    testing: {
      label: "Testing & Quality",
      items: [
        { name: "WebdriverIO", devicon: "devicon-webcomponents-plain", version: "v8", note: "E2E browser automation" },
        { name: "Appium", devicon: "devicon-android-plain colored", version: "v2", note: "Mobile automation" },
        { name: "Vitest", devicon: "devicon-vite-plain colored", version: "–", note: "Fast unit testing" },
      ],
    },
  },
  experience: [
    {
      company: "Mediant Labs",
      role: "Full Stack Engineer",
      period: "September 2026 – Present",
      duration: "Current",
      type: "Full Time",
      stack: ["React.js", "TypeScript", "FastAPI", "Multi-Tenant Architecture", "PostgreSQL", "Docker", "GitHub Actions", "AWS"],
      highlights: [
        "Developing secure, scalable web applications using React.js, TypeScript, FastAPI, and PostgreSQL with Multi-Tenant Architecture.",
        "Implementing role-based access control (RBAC), permission-based authorization, secure authentication, and API integration across frontend and backend modules.",
        "Covering frontend development, backend API development, database design, unit testing, Docker containerization, and GitHub Actions CI/CD pipelines.",
        "Configuring deployment pipelines following industry best practices in code quality, automated testing, and cloud deployment.",
      ],
    },
    {
      company: "Finstein Advizory - Nextgen",
      role: "Full Stack Developer",
      period: "July 2025 – May 2026",
      duration: "11 months",
      type: "Full Time",
      stack: ["React.js", "NestJS", "Multi-Tenant Architecture", "Redis", "Socket.IO", "PostgreSQL", "AWS Cognito", "S3", "Docker"],
      highlights: [
        "Built and scaled a multi-tenant healthcare SaaS platform using React.js, NestJS microservices, Redis, Socket.IO, and PostgreSQL with robust Multi-Tenant Architecture.",
        "Integrated EMR, appointment scheduling, AI-powered reporting, and medical image sharing workflows.",
        "Implemented tenant-isolated authentication and storage using AWS Cognito and S3 with RBAC-based access control.",
        "Engineered real-time collaboration using WebSockets/Socket.IO and Redis caching, achieving sub-100ms latency for concurrent clinical workflows.",
        "Integrated an intelligent hospital chatbot and optimized billing workflows, reducing manual entry errors by 30%.",
      ],
    },
    {
      company: "Finstein Advizory - Nextgen",
      role: "Junior Full Stack Developer",
      period: "December 2023 – June 2025",
      duration: "1.5 years",
      type: "Full Time",
      stack: ["Vue 3", "Nuxt 3", "Angular", "NestJS", "FastAPI", "PostgreSQL", "MySQL", "WebDriverIO", "Appium"],
      highlights: [
        "Developed healthcare and enterprise applications using Vue 3, Nuxt 3, Angular, NestJS, FastAPI, PostgreSQL, and MySQL.",
        "Built low-latency FastAPI WebSocket workflows, implemented RBAC, JWT authentication, and Keycloak SSO.",
        "Optimized 20+ SQL queries using TypeORM, reducing average API response times by 40%.",
        "Automated 200+ web and mobile test cases using WebDriverIO and Appium, reducing manual QA effort by 70%.",
      ],
    },
  ],
  projects: [
    {
      title: "Bug Tracking System",
      icon: "🐞",
      type: "Developer Tools · SaaS · Full Stack",
      overview:
        "Full-stack bug tracking and defect management system built with React.js, TypeScript, FastAPI, and PostgreSQL with robust REST APIs and database schema design.",
      stack: ["React.js", "TypeScript", "FastAPI", "PostgreSQL", "Docker", "GitHub Actions", "AWS"],
      tasks: [
        "Engineered end-to-end bug tracking workflows with role-based access control (RBAC) and permission-based authorization.",
        "Designed and implemented secure JWT authentication and RESTful APIs with FastAPI and PostgreSQL.",
        "Implemented automated unit testing, containerized services with Docker, and built GitHub Actions CI/CD pipelines.",
      ],
    },
    {
      title: "Multi-Tenant SaaS Collaboration Platform",
      icon: "🏥",
      type: "Healthcare · Multi-Tenant SaaS · Microservices",
      overview:
        "Scalable multi-tenant healthcare SaaS platform unifying clinical and administrative workflows across EMR, appointment scheduling, AI-powered reporting, and secure medical image sharing.",
      stack: ["React.js", "Vite", "NestJS", "Multi-Tenant Architecture", "Redis", "Socket.IO", "TypeORM", "Docker", "AWS"],
      tasks: [
        "Designed a scalable multi-tenant microservices architecture supporting EMR, appointment scheduling, AI-powered reporting, and secure medical-image workflows.",
        "Implemented tenant-level data isolation and authentication using AWS Cognito, with S3 for encrypted file storage.",
        "Built real-time updates with Redis and Socket.IO, and developed React.js and Redux frontend modules, reducing manual billing errors by 30%.",
      ],
    },
    {
      title: "Medical Real-Time Diagnostic Web Application",
      icon: "🩺",
      type: "Healthcare · Real-Time · SaMD",
      overview:
        "Real-time medical diagnostic system as part of an AI/ML Software as a Medical Device (SaMD) for 2D prenatal ultrasound analysis, targeting singleton pregnancies.",
      stack: ["Nuxt 3", "Vue 3", "FastAPI", "PostgreSQL", "WebSockets", "Keycloak", "Docker", "Vite"],
      tasks: [
        "Built low-latency async workflows with FastAPI WebSocket for live ultrasound clinical data streaming.",
        "Secured clinical access with Keycloak RBAC, JWT authentication, and SSO.",
        "Enforced data integrity via Pydantic schemas and managed zero-downtime PostgreSQL migrations with Alembic and SQLAlchemy.",
        "Deployed containerized microservices via Docker ensuring rigorous medical standards.",
      ],
    },
    {
      title: "Attendance & Workforce Management Platform",
      icon: "🏢",
      type: "Enterprise · Workforce Management",
      overview:
        "Enterprise attendance automation platform combining Face Recognition, QR scan, and GPS geo-fencing for real-time workforce tracking.",
      stack: ["Angular", "NestJS", "MySQL", "TypeORM", "Swagger"],
      tasks: [
        "Developed an enterprise attendance automation platform with multi-level authorization workflows.",
        "Built an end-to-end regularization module (approvals, leave, corrections) with multi-level authorization.",
        "Designed RESTful APIs documented via Swagger/OpenAPI, and optimized 10+ MySQL queries using TypeORM for better performance.",
      ],
    },
    {
      title: "Learning Management Application",
      icon: "🎓",
      type: "EdTech · Full Stack",
      overview:
        "Online coaching platform offering recorded classes, mock tests, and personalized study tracking with a fully responsive UI across devices.",
      stack: ["React.js", "Node.js", "MySQL", "TypeORM"],
      tasks: [
        "Integrated backend APIs for course management and user authentication workflows.",
        "Implemented intuitive UI components for structured learning and real-time progress tracking.",
        "Designed and optimized responsive layouts for mobile, tablet, and desktop screens to improve student engagement.",
      ],
    },
    {
      title: "Mobile & Web Application Automation Testing",
      icon: "⚡",
      type: "QA · Automation · Testing",
      overview:
        "Comprehensive automation framework to validate UI and functional workflows across mobile and web applications.",
      stack: ["WebDriverIO", "Appium", "Mocha", "Android Studio"],
      tasks: [
        "Developed reusable test scripts to guarantee comprehensive full-application coverage across mobile and web apps.",
        "Implemented cross-device and cross-browser testing workflows to verify consistent behavior and reliability.",
        "Significantly reduced manual testing effort by 70%, accelerating release cycles and elevating software quality.",
      ],
    },
  ],
  expertise: [
    { icon: "Clock", name: "Real-Time Systems SDE", desc: "Architected WebSocket systems with sub-100ms latency for live data acquisition and clinical validation." },
    { icon: "Layers", name: "Multi-Tenant SaaS Architecture", desc: "Designed secure multi-tenant microservices ensuring strict data isolation via AWS Cognito and S3." },
    { icon: "FastForward", name: "Database & API Tuning", desc: "Optimized 20+ critical MySQL/PostgreSQL queries, reducing average API response times by 40%." },
    { icon: "TestTube2", name: "Test Automation at Scale", desc: "Automated 200+ UI/functional test cases using WebdriverIO and Appium, cutting manual QA effort by 70%." },
    { icon: "Activity", name: "Production Reliability", desc: "Resolved 15+ high-priority incidents under strict SLA, maintaining 99.9% uptime across live platforms." },
    { icon: "FileText", name: "FDA Regulatory Compliance", desc: "Contributed to comprehensive SaMD software documentation for FDA regulatory submissions." },
    { icon: "Container", name: "Containerised Deployment", desc: "Used Docker containerisation and automated CI/CD pipelines to standardise environment deliveries." },
  ],
};
