// Standardized Fallback Benchmarks & Opportunities
// Used when remote backend API is offline or initial loading

export const FALLBACK_BENCHMARKS = [
  {
    id: 'fullstack_mern',
    title: 'Full Stack MERN Developer',
    domain: 'Software Engineering',
    description: 'Builds end-to-end web applications with React, Node.js, Express, and MongoDB.',
    averageStipend: '₹35,000 - ₹60,000 / mo',
    averagePackage: '₹8 - 16 LPA',
    requiredSkills: [
      { id: 'react', name: 'React.js', weight: 3, minLevel: 'Intermediate', isMandatory: true },
      { id: 'javascript', name: 'JavaScript (ES6+)', weight: 3, minLevel: 'Advanced', isMandatory: true },
      { id: 'nodejs', name: 'Node.js', weight: 3, minLevel: 'Intermediate', isMandatory: true },
      { id: 'express', name: 'Express.js', weight: 2, minLevel: 'Intermediate', isMandatory: true },
      { id: 'mongodb', name: 'MongoDB (NoSQL)', weight: 2, minLevel: 'Intermediate', isMandatory: true },
      { id: 'rest_api', name: 'RESTful API Design', weight: 2, minLevel: 'Intermediate', isMandatory: true },
      { id: 'git_github', name: 'Git & Version Control', weight: 2, minLevel: 'Intermediate', isMandatory: true },
      { id: 'dsa', name: 'Data Structures & Algorithms', weight: 2, minLevel: 'Intermediate', isMandatory: false },
      { id: 'docker', name: 'Docker & Containerization', weight: 1, minLevel: 'Beginner', isMandatory: false },
      { id: 'typescript', name: 'TypeScript', weight: 1, minLevel: 'Beginner', isMandatory: false }
    ],
    recommendedCourses: [
      { skill: 'Docker & Containerization', title: 'Containerize Full-Stack Apps with Docker & Compose', resource: 'Docker Official Docs & Coursera' },
      { skill: 'TypeScript', title: 'TypeScript for React & Node Backend Developers', resource: 'ExecuteProgram / TotalTypeScript' },
      { skill: 'Data Structures & Algorithms', title: 'Algorithmic Problem Solving in JavaScript', resource: 'LeetCode & NeetCode' }
    ]
  },
  {
    id: 'ai_ml_engineer',
    title: 'AI / Machine Learning Engineer',
    domain: 'Artificial Intelligence & Data',
    description: 'Designs, trains, and deploys predictive machine learning and NLP models.',
    averageStipend: '₹40,000 - ₹75,000 / mo',
    averagePackage: '₹10 - 22 LPA',
    requiredSkills: [
      { id: 'python', name: 'Python', weight: 3, minLevel: 'Advanced', isMandatory: true },
      { id: 'machine_learning', name: 'Machine Learning Fundamentals', weight: 3, minLevel: 'Intermediate', isMandatory: true },
      { id: 'data_analysis', name: 'Pandas & NumPy Data Analysis', weight: 3, minLevel: 'Intermediate', isMandatory: true },
      { id: 'deep_learning', name: 'Deep Learning & Neural Networks', weight: 2, minLevel: 'Intermediate', isMandatory: true },
      { id: 'nlp', name: 'Natural Language Processing (NLP)', weight: 2, minLevel: 'Beginner', isMandatory: false },
      { id: 'dsa', name: 'Data Structures & Algorithms', weight: 2, minLevel: 'Intermediate', isMandatory: true },
      { id: 'git_github', name: 'Git & Version Control', weight: 1, minLevel: 'Intermediate', isMandatory: false },
      { id: 'rest_api', name: 'RESTful API Design', weight: 1, minLevel: 'Beginner', isMandatory: false }
    ],
    recommendedCourses: [
      { skill: 'Natural Language Processing (NLP)', title: 'HuggingFace Transformers & LLM Fine-tuning', resource: 'DeepLearning.AI' },
      { skill: 'Deep Learning & Neural Networks', title: 'Deep Learning Specialization by Andrew Ng', resource: 'Coursera' },
      { skill: 'RESTful API Design', title: 'Serving ML Models with FastAPI & Docker', resource: 'FastAPI Tutorial' }
    ]
  },
  {
    id: 'cloud_devops',
    title: 'Cloud & DevOps Engineer',
    domain: 'Infrastructure & Cloud Systems',
    description: 'Automates deployments, CI/CD pipelines, container orchestration, and cloud infrastructure.',
    averageStipend: '₹35,000 - ₹65,000 / mo',
    averagePackage: '₹9 - 18 LPA',
    requiredSkills: [
      { id: 'linux', name: 'Linux System Administration', weight: 3, minLevel: 'Intermediate', isMandatory: true },
      { id: 'docker', name: 'Docker & Containerization', weight: 3, minLevel: 'Intermediate', isMandatory: true },
      { id: 'aws', name: 'AWS Cloud Services', weight: 3, minLevel: 'Intermediate', isMandatory: true },
      { id: 'cicd', name: 'CI/CD Pipelines & GitHub Actions', weight: 3, minLevel: 'Intermediate', isMandatory: true },
      { id: 'kubernetes', name: 'Kubernetes', weight: 2, minLevel: 'Beginner', isMandatory: false },
      { id: 'python', name: 'Python', weight: 2, minLevel: 'Intermediate', isMandatory: false },
      { id: 'git_github', name: 'Git & Version Control', weight: 2, minLevel: 'Intermediate', isMandatory: true },
      { id: 'os_networking', name: 'OS & Computer Networks', weight: 2, minLevel: 'Intermediate', isMandatory: true }
    ],
    recommendedCourses: [
      { skill: 'Kubernetes', title: 'Certified Kubernetes Administrator (CKA) Hands-on', resource: 'KodeKloud' },
      { skill: 'AWS Cloud Services', title: 'AWS Certified Solutions Architect Associate', resource: 'AWS Skill Builder' },
      { skill: 'CI/CD Pipelines & GitHub Actions', title: 'Automated CI/CD with GitHub Actions', resource: 'GitHub Learning Lab' }
    ]
  },
  {
    id: 'backend_engineer',
    title: 'Backend Systems Engineer',
    domain: 'Software Engineering',
    description: 'Designs resilient server architectures, high-performance APIs, and database models.',
    averageStipend: '₹35,000 - ₹60,000 / mo',
    averagePackage: '₹8 - 17 LPA',
    requiredSkills: [
      { id: 'nodejs', name: 'Node.js', weight: 3, minLevel: 'Advanced', isMandatory: true },
      { id: 'express', name: 'Express.js', weight: 2, minLevel: 'Intermediate', isMandatory: true },
      { id: 'postgresql', name: 'PostgreSQL (SQL)', weight: 3, minLevel: 'Intermediate', isMandatory: true },
      { id: 'rest_api', name: 'RESTful API Design', weight: 3, minLevel: 'Advanced', isMandatory: true },
      { id: 'system_design', name: 'System Design & Architecture', weight: 2, minLevel: 'Intermediate', isMandatory: true },
      { id: 'redis', name: 'Redis Caching', weight: 2, minLevel: 'Beginner', isMandatory: false },
      { id: 'docker', name: 'Docker & Containerization', weight: 2, minLevel: 'Intermediate', isMandatory: false },
      { id: 'dsa', name: 'Data Structures & Algorithms', weight: 3, minLevel: 'Advanced', isMandatory: true },
      { id: 'dbms', name: 'Database Management Systems (DBMS)', weight: 2, minLevel: 'Intermediate', isMandatory: true }
    ],
    recommendedCourses: [
      { skill: 'Redis Caching', title: 'High-Throughput Caching & Rate-Limiting with Redis', resource: 'Redis University' },
      { skill: 'System Design & Architecture', title: 'System Design Primer & Scalable Architectures', resource: 'ByteByteGo' },
      { skill: 'PostgreSQL (SQL)', title: 'Advanced SQL Query Optimization & Indexing', resource: 'Use The Index, Luke!' }
    ]
  }
];

export const FALLBACK_OPPORTUNITIES = [
  {
    id: 'opp_fullstack_razorpay',
    title: 'Full Stack Engineering Intern',
    company: 'Razorpay Financial Cloud',
    partnerType: 'FinTech Enterprise',
    location: 'Bengaluru / Hybrid',
    type: 'Internship (6 Months) + PPO',
    stipend: '₹45,000 / month',
    fullTimePackage: '₹14 - 18 LPA',
    minCgpa: 7.5,
    eligibleBatches: [2025, 2026, 2027],
    targetRoleBenchmark: 'fullstack_mern',
    requiredSkills: ['React.js', 'Node.js', 'Express.js', 'MongoDB (NoSQL)', 'RESTful API Design'],
    preferredSkills: ['Docker & Containerization', 'TypeScript', 'Git & Version Control'],
    deadline: '2026-11-15',
    description: 'Collaborate with senior payment gateway engineers to build robust merchant checkout workflows and scalable microservices.'
  },
  {
    id: 'opp_aiml_zomato',
    title: 'Machine Learning / AI Associate Intern',
    company: 'NeuralBytes AI Labs',
    partnerType: 'AI & Data Tech Partner',
    location: 'Gurugram / Onsite',
    type: 'Summer Research Internship',
    stipend: '₹50,000 / month',
    fullTimePackage: '₹16 - 22 LPA',
    minCgpa: 8.0,
    eligibleBatches: [2025, 2026],
    targetRoleBenchmark: 'ai_ml_engineer',
    requiredSkills: ['Python', 'Machine Learning Fundamentals', 'Pandas & NumPy Data Analysis'],
    preferredSkills: ['Deep Learning & Neural Networks', 'Natural Language Processing (NLP)', 'RESTful API Design'],
    deadline: '2026-11-20',
    description: 'Develop recommendation and demand-forecasting algorithms using PyTorch and scikit-learn on high-volume consumer telemetry data.'
  },
  {
    id: 'opp_devops_cloudscale',
    title: 'Cloud DevOps & SRE Intern',
    company: 'CloudScale Infrastructure Solutions',
    partnerType: 'Cloud Infrastructure Partner',
    location: 'Remote / India',
    type: 'Internship with Placement Offer',
    stipend: '₹40,000 / month',
    fullTimePackage: '₹12 - 16 LPA',
    minCgpa: 7.0,
    eligibleBatches: [2025, 2026],
    targetRoleBenchmark: 'cloud_devops',
    requiredSkills: ['Linux System Administration', 'Docker & Containerization', 'AWS Cloud Services'],
    preferredSkills: ['CI/CD Pipelines & GitHub Actions', 'Kubernetes', 'Python'],
    deadline: '2026-11-30',
    description: 'Help automate infrastructure deployments, monitor containerized Kubernetes clusters, and build automated CI/CD test runners.'
  },
  {
    id: 'opp_backend_cred',
    title: 'Backend Systems Engineer - Campus Placement Drive',
    company: 'FinVantage Systems',
    partnerType: 'Enterprise Banking Partner',
    location: 'Hyderabad / Hybrid',
    type: 'Full-Time Campus Placement',
    stipend: '₹55,000 / month (Internship)',
    fullTimePackage: '₹15 - 20 LPA',
    minCgpa: 7.5,
    eligibleBatches: [2025, 2026],
    targetRoleBenchmark: 'backend_engineer',
    requiredSkills: ['Node.js', 'PostgreSQL (SQL)', 'RESTful API Design', 'Data Structures & Algorithms'],
    preferredSkills: ['System Design & Architecture', 'Redis Caching', 'Docker & Containerization'],
    deadline: '2026-12-05',
    description: 'Engineer high-throughput transactional backends, implement distributed locks with Redis, and optimize complex relational database queries.'
  },
  {
    id: 'opp_frontend_swiggy',
    title: 'Frontend Experience Developer Intern',
    company: 'HyperCart Digital',
    partnerType: 'E-Commerce Industry Partner',
    location: 'Remote / Hybrid',
    type: 'Internship (3 Months)',
    stipend: '₹35,000 / month',
    fullTimePackage: '₹10 - 14 LPA',
    minCgpa: 6.8,
    eligibleBatches: [2025, 2026, 2027],
    targetRoleBenchmark: 'fullstack_mern',
    requiredSkills: ['React.js', 'JavaScript (ES6+)', 'HTML5 & CSS3'],
    preferredSkills: ['TypeScript', 'Git & Version Control', 'Tailwind CSS'],
    deadline: '2026-11-18',
    description: 'Craft dynamic responsive UI features, optimize client render benchmarks, and implement stateful checkout interactions.'
  }
];

export const PROFICIENCY_LEVELS = ['Beginner', 'Intermediate', 'Advanced', 'Expert'];

export const LEVEL_COLORS = {
  Beginner: '#38bdf8',
  Intermediate: '#818cf8',
  Advanced: '#a855f7',
  Expert: '#f59e0b'
};
