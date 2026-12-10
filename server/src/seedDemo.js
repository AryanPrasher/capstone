import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../.env') });
dotenv.config();

import { connectDatabase, closeDatabase } from './config/database.js';
import User from './models/User.js';
import Benchmark from './models/Benchmark.js';
import Opportunity from './models/Opportunity.js';
import Application from './models/Application.js';

const DEMO_USERS = [
  {
    name: 'Ananya Verma',
    email: 'ananya.verma@apex.edu',
    username: 'ananya_verma',
    password: 'Password@123',
    role: 'student',
    institutionName: 'Apex Institute of Technology',
    department: 'Computer Science & Engineering',
    degree: 'B.Tech Computer Science & Engineering',
    cgpa: 8.9,
    graduationYear: 2026,
    studentId: 'CS2022-104',
    verifiedByTpo: true,
    targetRole: 'fullstack_mern',
    bio: 'Full-stack MERN developer focused on scalable payment APIs and modern React interfaces.',
    githubUrl: 'https://github.com/ananya-verma',
    linkedinUrl: 'https://linkedin.com/in/ananya-verma',
    skills: [
      { id: 'react', name: 'React.js', proficiency: 'Advanced', category: 'Frontend Development' },
      { id: 'javascript', name: 'JavaScript (ES6+)', proficiency: 'Advanced', category: 'Frontend Development' },
      { id: 'nodejs', name: 'Node.js', proficiency: 'Advanced', category: 'Backend & APIs' },
      { id: 'express', name: 'Express.js', proficiency: 'Intermediate', category: 'Backend & APIs' },
      { id: 'mongodb', name: 'MongoDB (NoSQL)', proficiency: 'Advanced', category: 'Databases & Storage' },
      { id: 'rest_api', name: 'RESTful API Design', proficiency: 'Intermediate', category: 'Backend & APIs' },
      { id: 'git_github', name: 'Git & Version Control', proficiency: 'Advanced', category: 'Core Computer Science & Soft Skills' },
      { id: 'typescript', name: 'TypeScript', proficiency: 'Intermediate', category: 'Frontend Development' }
    ],
    projects: [
      {
        title: 'Campus Event & Placement Tracker',
        description: 'Built an end-to-end MERN app managing campus recruitment drives and student registrations.',
        techStack: ['React', 'Node.js', 'Express', 'MongoDB'],
        githubUrl: 'https://github.com/ananya-verma/placement-tracker'
      }
    ],
    certifications: [
      {
        name: 'Meta Full-Stack Engineering Certificate',
        issuer: 'Coursera / Meta',
        issueYear: '2025'
      }
    ]
  },
  {
    name: 'Rohit Mehta',
    email: 'rohit.mehta@apex.edu',
    username: 'rohit_mehta',
    password: 'Password@123',
    role: 'student',
    institutionName: 'Apex Institute of Technology',
    department: 'Artificial Intelligence & Data Science',
    degree: 'B.Tech AI & Data Science',
    cgpa: 8.3,
    graduationYear: 2026,
    studentId: 'AI2022-219',
    verifiedByTpo: true,
    targetRole: 'ai_ml_engineer',
    bio: 'ML engineering student working with NLP transformers, PyTorch, and FastAPI inference services.',
    skills: [
      { id: 'python', name: 'Python', proficiency: 'Advanced', category: 'Backend & APIs' },
      { id: 'machine_learning', name: 'Machine Learning Fundamentals', proficiency: 'Advanced', category: 'Data Science & AI/ML' },
      { id: 'data_analysis', name: 'Pandas & NumPy Data Analysis', proficiency: 'Advanced', category: 'Data Science & AI/ML' },
      { id: 'deep_learning', name: 'Deep Learning & Neural Networks', proficiency: 'Intermediate', category: 'Data Science & AI/ML' },
      { id: 'dsa', name: 'Data Structures & Algorithms', proficiency: 'Intermediate', category: 'Core Computer Science & Soft Skills' },
      { id: 'git_github', name: 'Git & Version Control', proficiency: 'Intermediate', category: 'Core Computer Science & Soft Skills' }
    ],
    projects: [
      {
        title: 'Resume Semantic Skill Extractor',
        description: 'Trained an NLP pipeline extracting technical skill entities from academic resumes.',
        techStack: ['Python', 'PyTorch', 'FastAPI', 'Pandas'],
        githubUrl: 'https://github.com/rohit-mehta/skill-extractor'
      }
    ]
  },
  {
    name: 'Kavya Nair',
    email: 'kavya.nair@apex.edu',
    username: 'kavya_nair',
    password: 'Password@123',
    role: 'student',
    institutionName: 'Apex Institute of Technology',
    department: 'Information Technology',
    degree: 'B.Tech Information Technology',
    cgpa: 7.8,
    graduationYear: 2026,
    studentId: 'IT2022-077',
    verifiedByTpo: false,
    targetRole: 'cloud_devops',
    bio: 'Cloud & SRE enthusiast automating CI/CD pipelines with Docker, GitHub Actions, and AWS.',
    skills: [
      { id: 'linux', name: 'Linux System Administration', proficiency: 'Advanced', category: 'Cloud & DevOps' },
      { id: 'docker', name: 'Docker & Containerization', proficiency: 'Intermediate', category: 'Cloud & DevOps' },
      { id: 'aws', name: 'AWS Cloud Services', proficiency: 'Intermediate', category: 'Cloud & DevOps' },
      { id: 'cicd', name: 'CI/CD Pipelines & GitHub Actions', proficiency: 'Intermediate', category: 'Cloud & DevOps' },
      { id: 'git_github', name: 'Git & Version Control', proficiency: 'Advanced', category: 'Core Computer Science & Soft Skills' }
    ],
    projects: [
      {
        title: 'Zero-Downtime Container Deployer',
        description: 'Automated Docker container rollouts on AWS EC2 with GitHub Actions health checks.',
        techStack: ['Docker', 'AWS', 'GitHub Actions', 'Linux']
      }
    ]
  },
  {
    name: 'Dr. Meera Kulkarni (TPO)',
    email: 'tpo@apex.edu',
    username: 'tpo_apex',
    password: 'Password@123',
    role: 'institution_tpo',
    institutionName: 'Apex Institute of Technology',
    department: 'Training & Placement Cell'
  },
  {
    name: 'Siddharth Rao (HR Lead)',
    email: 'talent@razorpay-demo.com',
    username: 'recruiter_razorpay',
    password: 'Password@123',
    role: 'industry_recruiter',
    organizationName: 'Razorpay Financial Cloud',
    department: 'University Engineering Hiring'
  }
];

async function runSeed() {
  try {
    await connectDatabase();

    const userMap = new Map();
    for (const demo of DEMO_USERS) {
      let existing = await User.findOne({
        $or: [{ username: demo.username }, { email: demo.email }]
      });
      if (!existing) {
        existing = await User.create(demo);
        console.log(`👤 Created demo ${demo.role}: ${demo.username}`);
      } else {
        console.log(`⏭️  Demo user already exists: ${demo.username}`);
      }
      userMap.set(demo.username, existing);
    }

    const demoApps = [
      {
        username: 'ananya_verma',
        opportunityId: 'opp_fullstack_razorpay',
        opportunityTitle: 'Full Stack Engineering Intern',
        company: 'Razorpay Financial Cloud',
        matchScore: 88,
        cgpaAtApply: 8.9,
        isEligible: true,
        status: 'Shortlisted',
        coverNote: 'Built production-ready MERN applications and REST APIs with automated tests.'
      },
      {
        username: 'ananya_verma',
        opportunityId: 'opp_frontend_swiggy',
        opportunityTitle: 'Frontend Experience Developer Intern',
        company: 'HyperCart Digital',
        matchScore: 92,
        cgpaAtApply: 8.9,
        isEligible: true,
        status: 'Interview Scheduled',
        coverNote: 'Strong React 19, TypeScript, and CSS architecture background.'
      },
      {
        username: 'rohit_mehta',
        opportunityId: 'opp_aiml_zomato',
        opportunityTitle: 'Machine Learning / AI Associate Intern',
        company: 'NeuralBytes AI Labs',
        matchScore: 86,
        cgpaAtApply: 8.3,
        isEligible: true,
        status: 'Offered',
        coverNote: 'Developed NLP extraction models with PyTorch and Pandas.'
      },
      {
        username: 'kavya_nair',
        opportunityId: 'opp_devops_cloudscale',
        opportunityTitle: 'Cloud DevOps & SRE Intern',
        company: 'CloudScale Infrastructure Solutions',
        matchScore: 81,
        cgpaAtApply: 7.8,
        isEligible: true,
        status: 'Applied',
        coverNote: 'Hands-on experience containerizing full-stack services with Docker & AWS.'
      },
      {
        username: 'rohit_mehta',
        opportunityId: 'opp_backend_cred',
        opportunityTitle: 'Backend Systems Engineer - Campus Placement Drive',
        company: 'FinVantage Systems',
        matchScore: 68,
        cgpaAtApply: 8.3,
        isEligible: true,
        status: 'Applied',
        coverNote: 'Interested in high-throughput API engineering and distributed systems.'
      }
    ];

    for (const app of demoApps) {
      const student = userMap.get(app.username);
      if (!student) continue;

      const exists = await Application.findOne({
        student: student._id,
        opportunityId: app.opportunityId
      });

      if (!exists) {
        await Application.create({
          student: student._id,
          studentName: student.name,
          studentEmail: student.email,
          institutionName: student.institutionName || 'Apex Institute of Technology',
          opportunityId: app.opportunityId,
          opportunityTitle: app.opportunityTitle,
          company: app.company,
          matchScore: app.matchScore,
          cgpaAtApply: app.cgpaAtApply,
          isEligible: app.isEligible,
          status: app.status,
          coverNote: app.coverNote
        });
        console.log(`📄 Created demo application: ${student.name} -> ${app.company} (${app.status})`);
      }
    }

    const summary = {
      users: await User.countDocuments(),
      benchmarks: await Benchmark.countDocuments(),
      opportunities: await Opportunity.countDocuments(),
      applications: await Application.countDocuments()
    };
    console.log('✅ MongoDB Compass "skillsync" collection counts:', JSON.stringify(summary));
  } catch (err) {
    console.error('❌ Demo seed failed:', err);
    process.exitCode = 1;
  } finally {
    await closeDatabase();
    process.exit(process.exitCode || 0);
  }
}

runSeed();
