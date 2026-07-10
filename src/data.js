export const DATA = {
  personal: {
    name: "Sathish P",
    role: "Full Stack Developer",
    tagline:
      "Building scalable SaaS platforms and real-time applications with clean architecture, performance-driven design, and reliable engineering practices.",
    summary:
      'Full Stack Developer with <strong>3 years of experience</strong> building <strong>scalable web and SaaS applications</strong> using <strong>Angular, React.js, Vue.js, Node.js, Express.js, NestJS, Python and FastAPI</strong>. Proficient in <strong>JavaScript, TypeScript, REST APIs, WebSocket, and Microservices architecture</strong>. Experienced with <strong>PostgreSQL, MySQL, Redis, Docker, AWS, and CI/CD pipelines</strong>. Delivered high-performance, secure, and scalable solutions across healthcare, attendance, and multi-tenant systems in Agile environments.',
    email: "sathish2001p@gmail.com",
    phone: "+91 6369130069",
    linkedin: "https://www.linkedin.com/in/sathish-p-a15128255/",
    location: "Tamil Nadu, India",
    available: true,
    meta: [
      { icon: "MapPin", label: "Tamil Nadu, India" },
      { icon: "Calendar", label: "3 Years Experience" },
      { icon: "Building2", label: "Finstein · Full Time" },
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
        { name: "AWS", devicon: "devicon-amazonwebservices-plain-wordmark colored", version: "–", note: "Cognito, S3, SES, SMS" },
        { name: "Docker", devicon: "devicon-docker-plain colored", version: "v24", note: "Containerised deployment" },
        { name: "GitHub Actions", devicon: "devicon-github-original", version: "–", note: "CI workflows" },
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
      company: "Finstein",
      role: "Full Stack Developer",
      period: "July 2025 – May 2026",
      type: "Full Time",
      highlights: [
        "Built and scaled a multi-tenant healthcare SaaS platform using React.js, NestJS microservices, Redis, and Socket.IO.",
        "Integrated EMR, appointment scheduling, AI-powered reporting, and secure medical image sharing workflows.",
        "Implemented secure AWS Cognito authentication and AWS S3 tenant-isolated storage for data privacy.",
        "Engineered sub-100ms real-time collaboration using WebSockets and improved response time through Redis caching.",
        "Integrated an intelligent hospital chatbot and optimized billing workflows, reducing manual entry errors by 30%."
      ],
    },
    {
      company: "Finstein",
      role: "Junior Full Stack Developer",
      period: "December 2023 – June 2025",
      type: "Full Time",
      highlights: [
        "Developed real-time healthcare and enterprise applications using Nuxt 3, Vue 3, FastAPI, Angular, and NestJS.",
        "Built low-latency asynchronous workflows using FastAPI WebSockets and integrated Keycloak SSO/RBAC authentication.",
        "Designed responsive frontend modules, RESTful APIs, and optimized SQL queries using TypeORM for high data accuracy.",
        "Contributed to automation testing frameworks using WebDriverIO and Appium, reducing manual QA effort by 70%."
      ],
    }
  ],
  projects: [
    {
      title: "Multi-Tenant SaaS Collaboration Platform",
      icon: "👥",
      type: "Healthcare · SaaS · Microservices",
      overview:
        "Scalable multi-tenant healthcare SaaS platform unifying clinical and administrative workflows across EMR, appointment scheduling, AI-powered reporting, and secure medical image sharing.",
      stack: ["React.js", "NestJS", "Redis", "Socket.IO", "TypeORM", "Docker", "AWS"],
      tasks: [
        "Secured the platform with AWS Cognito and AWS S3 for tenant-isolated storage.",
        "Engineered sub-100ms real-time collaboration via WebSockets and Socket.IO.",
        "Boosted API performance through Redis caching and modular NestJS microservices.",
        "Integrated an intelligent hospital chatbot and optimized billing workflows, reducing manual entry errors by 30%."
      ],
    },
    {
      title: "Medical Real-Time Diagnostic Web Application",
      icon: "🏥",
      type: "Healthcare · Real-Time · SaMD",
      overview:
        "Real-time medical diagnostic system as part of an AI/ML Software as a Medical Device (SaMD) for 2D prenatal ultrasound analysis, targeting singleton pregnancies.",
      stack: ["Nuxt 3", "FastAPI", "PostgreSQL", "WebSockets", "Keycloak", "Alembic", "SQLAlchemy", "Docker"],
      tasks: [
        "Built low-latency async workflows using FastAPI WebSocket for live ultrasound data.",
        "Implemented Keycloak RBAC, JWT authentication, and SSO for authorized clinical access.",
        "Enforced data integrity using Pydantic schemas and managed zero-downtime migrations with Alembic.",
        "Optimized PostgreSQL queries and containerized services for scalable deployment."
      ],
    },
    {
      title: "Attendance & Workforce Management Platform",
      icon: "🔗",
      type: "Enterprise · Attendance · Payroll",
      overview:
        "Enterprise attendance automation platform integrating Face Recognition, QR Scan, GPS Geo-fencing, and Biometrics to deliver accurate workforce tracking.",
      stack: ["Angular", "NestJS", "MySQL", "TypeORM", "Swagger"],
      tasks: [
        "Built the end-to-end Regularization Module including approval and leave management workflows.",
        "Designed RESTful APIs documented via Swagger/OpenAPI for multi-level authorization support.",
        "Optimized 10+ MySQL queries using TypeORM to improve real-time data accuracy and performance."
      ],
    },
    {
      title: "Learning Management Application",
      icon: "🎓",
      type: "EdTech · Full Stack",
      overview:
        "Online coaching platform delivering recorded classes, mock tests, and personalized study tracking across responsive screens.",
      stack: ["React.js", "Node.js", "MySQL", "TypeORM"],
      tasks: [
        "Integrated backend APIs for course management and user authentication workflows.",
        "Implemented intuitive UI components for structured learning and real-time progress tracking.",
        "Designed and optimized responsive layouts for mobile, tablet, and desktop screens."
      ],
    },
    {
      title: "Mobile & Web Application Automation Testing",
      icon: "🧪",
      type: "QA · Automation · Testing",
      overview:
        "Automation framework to validate UI and functional workflows across mobile and web applications.",
      stack: ["WebdriverIO", "Appium", "Mocha", "Android Studio"],
      tasks: [
        "Developed reusable test scripts to guarantee comprehensive full-application coverage.",
        "Implemented cross-device and cross-browser testing workflows to verify consistent behavior.",
        "Significantly reduced manual testing effort by 70% and accelerated release cycles."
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
