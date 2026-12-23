import { PortfolioConfig } from '../types';

/**
 * SINGLE SOURCE OF TRUTH — SUMIT PATRA
 * -----------------------------------------------------------
 * Populated directly from Sumit Patra's resume.
 * Edit this file anytime to update projects, skills, education,
 * contact details, or links across both the UI and 3D scene.
 */
export const PORTFOLIO: PortfolioConfig = {
  name: 'Sumit Patra',
  firstName: 'Sumit',
  lastName: 'Patra',
  monogram: 'SP',
  role: 'AI/ML & Full-Stack Developer',
  tagline: 'Computer Science student building intelligent models & resilient full-stack systems.',
  location: 'Kolkata, West Bengal, India',
  timezone: 'IST (UTC+5:30)',
  availability: 'Seeking AI/ML, Data Science or SDE internships',
  phone: '+91 6291856656',
  email: 'patra.sumit2004@gmail.com',
  github: 'https://github.com/Sumit07p',
  linkedin: 'https://linkedin.com/in/sumit-patra-92a40821b',
  heroSummary:
    'Third-year B.Tech Computer Science student with a certified AI/ML internship (Python) and a solid grasp of REST APIs, authentication, and databases. Building full-stack software with AI-assisted development (Claude).',
  aboutHeadline: 'From transfer-learning models to JWT-secured full-stack platforms.',
  aboutParagraphs: [
    'I am a third-year B.Tech Computer Science & Engineering student at Ramkrishna Mahato Government Engineering College (MAKAUT), building on a Diploma in CST (83%) from Canning Government Polytechnic.',
    'After completing a 3-month certified AI/ML internship at Euphoria GenX (techno Exponent), I focus on combining practical machine learning with clean REST APIs, MongoDB/SQL backends, and responsive React & Next.js interfaces — accelerated by structured AI-assisted development workflows.',
  ],
  stats: [
    { value: '2nd', label: 'Hackathon Place', detail: 'TECHLAVYA Ignite 2026' },
    { value: '77%', label: 'Model Compression', detail: 'TFLite at ~1.2% loss' },
    { value: '83%', label: 'Diploma in CST', detail: 'Canning Govt. Polytechnic' },
    { value: '3 mo', label: 'AI/ML Internship', detail: 'Euphoria GenX (Python)' },
  ],
  principles: [
    {
      index: '01',
      title: 'Practical ML deployment',
      body: 'Models only matter when they run reliably on real devices — like quantizing MobileNetV2 to TFLite for offline inference at 77% smaller size.',
    },
    {
      index: '02',
      title: 'Solid API & data foundations',
      body: 'Clean REST architectures, JWT authentication, stock reservation logic, and thorough Postman verification keep full-stack apps trustworthy.',
    },
    {
      index: '03',
      title: 'AI-assisted velocity, human review',
      body: 'Using Claude and prompt engineering to iterate faster while carefully reviewing, testing, and debugging every line that ships.',
    },
  ],
  projectsNote:
    'Built using AI-assisted development (prompting, reviewing, and testing generated code).',
  projects: [
    {
      id: 'shramik-setu',
      index: '01',
      title: 'Shramik Setu',
      subtitle: 'Manpower supply platform & JWT-secured admin console',
      year: 'Nov – Dec 2026',
      role: 'Full-Stack Developer',
      category: 'Full-Stack / Web App',
      summary:
        'A client website where businesses submit labour requirements and job seekers register as workers, paired with a protected admin panel for managing leads and placements.',
      challenge:
        'Connecting two distinct user workflows — business hiring requests and worker onboarding — while giving administrators fast filtering and clear status tracking.',
      architecture:
        'Built with Next.js, React, and Tailwind CSS on the frontend backed by Node.js, Express.js, and MongoDB. Secured the admin panel with JWT authentication, search, filters, status tracking, and notes.',
      stack: ['Next.js', 'React', 'Tailwind CSS', 'Node.js', 'Express.js', 'MongoDB', 'JWT'],
      metrics: [
        { label: 'Auth Layer', value: 'JWT' },
        { label: 'Workflows', value: '2 Sides' },
        { label: 'Timeline', value: 'Nov–Dec 26' },
      ],
      liveUrl: 'https://github.com/Sumit07p',
      repoUrl: 'https://github.com/Sumit07p',
      accentHex: '#e8a84b',
      secondaryHex: '#4f7ea8',
      pattern: 'grid',
    },
    {
      id: 'terravita',
      index: '02',
      title: 'Terravita',
      subtitle: 'E-commerce platform backend REST API & checkout engine',
      year: 'Oct – Nov 2026',
      role: 'Backend & Full-Stack Developer',
      category: 'REST API / E-Commerce',
      summary:
        'Client demo e-commerce platform featuring a complete backend REST API for product catalog, JWT login, shopping cart, and orders with stock reservation.',
      challenge:
        'Handling accurate checkout calculations (GST, coupons, and pincode serviceability) alongside inventory-safe order creation and admin API endpoints.',
      architecture:
        'Engineered modular Node.js and Express.js APIs backed by MongoDB with JWT authentication, order stock reservation logic, checkout pricing engine, and React UI integration. Verified end-to-end in Postman.',
      stack: ['Node.js', 'Express.js', 'MongoDB', 'JWT', 'Postman', 'React'],
      metrics: [
        { label: 'Checkout', value: 'GST+Coupon' },
        { label: 'API Testing', value: 'Postman' },
        { label: 'Inventory', value: 'Reserved' },
      ],
      liveUrl: 'https://github.com/Sumit07p/terravita',
      repoUrl: 'https://github.com/Sumit07p/terravita',
      accentHex: '#68b5ff',
      secondaryHex: '#8d99ae',
      pattern: 'orbit',
    },
    {
      id: 'smart-hostel',
      index: '03',
      title: 'Smart Hostel',
      subtitle: 'Full-stack hostel management system (Hackathon Winner)',
      year: '2026',
      role: 'Full-Stack Developer',
      category: '2nd Place · TECHLAVYA Ignite',
      summary:
        'A full-stack hostel management web application built during HACK-VENGERS at TECHLAVYA Ignite 2026, earning 2nd Place at the college hackathon.',
      challenge:
        'Delivering a cohesive, reliable, demo-ready full-stack hostel management experience under tight hackathon time constraints.',
      architecture:
        'Developed a responsive React + Vite frontend wired to a Node.js, Express.js, and MongoDB backend for streamlined hostel records and administration.',
      stack: ['React', 'Vite', 'Node.js', 'Express.js', 'MongoDB'],
      metrics: [
        { label: 'Award', value: '2nd Place' },
        { label: 'Event', value: 'TECHLAVYA' },
        { label: 'Stack', value: 'MERN' },
      ],
      liveUrl: 'https://github.com/Sumit07p/hackathon2k26',
      repoUrl: 'https://github.com/Sumit07p/hackathon2k26',
      accentHex: '#d97f59',
      secondaryHex: '#e8a84b',
      pattern: 'prism',
    },
    {
      id: 'plant-disease-detector',
      index: '04',
      title: 'Plant Disease AI',
      subtitle: 'Offline tomato leaf disease classifier (TFLite)',
      year: '2026',
      role: 'ML / Computer Vision Developer',
      category: 'Computer Vision / Edge AI',
      summary:
        'An offline-capable computer vision classifier for detecting tomato leaf diseases using transfer learning with MobileNetV2 and TensorFlow Lite quantization.',
      challenge:
        'Shrinking a deep image classification model enough for lightweight offline inference without sacrificing practical diagnostic accuracy.',
      architecture:
        'Trained a transfer-learning classifier in Python with TensorFlow, Keras, and MobileNetV2, then applied TFLite quantization to cut model size by ~77% with only ~1.2% accuracy loss.',
      stack: ['Python', 'TensorFlow', 'Keras', 'MobileNetV2', 'TFLite'],
      metrics: [
        { label: 'Size Cut', value: '~77%' },
        { label: 'Acc. Loss', value: '~1.2%' },
        { label: 'Backbone', value: 'MobileNetV2' },
      ],
      liveUrl: 'https://github.com/Sumit07p/plant-disease-detector-offline',
      repoUrl: 'https://github.com/Sumit07p/plant-disease-detector-offline',
      accentHex: '#a3b18a',
      secondaryHex: '#5c7c89',
      pattern: 'waves',
    },
  ],
  skills: [
    {
      id: 'ai',
      label: 'AI / ML & AI-Assisted Dev',
      shortLabel: 'AI / ML',
      description: 'Transfer learning, edge quantization, and structured AI-assisted engineering workflows.',
      color: '#e8a84b',
      items: ['Python', 'TensorFlow', 'Transfer Learning', 'TensorFlow Lite', 'Claude', 'Prompt Engineering'],
    },
    {
      id: 'web',
      label: 'Web & Languages',
      shortLabel: 'Frontend',
      description: 'Responsive full-stack web interfaces and core programming foundations.',
      color: '#68b5ff',
      items: ['React.js', 'Next.js', 'JavaScript', 'Tailwind CSS', 'HTML', 'CSS', 'C', 'PHP', 'SQL'],
    },
    {
      id: 'backend',
      label: 'APIs, Security & Databases',
      shortLabel: 'Backend',
      description: 'RESTful backend architecture, JWT authentication, and relational/NoSQL databases.',
      color: '#d97f59',
      items: ['Node.js', 'Express.js', 'REST APIs', 'JWT Authentication', 'MongoDB', 'MySQL', 'PostgreSQL', 'Postman'],
    },
    {
      id: 'tools',
      label: 'Tools & CS Fundamentals',
      shortLabel: 'Tools',
      description: 'Version control, debugging discipline, data structures, and object-oriented design.',
      color: '#9db4a0',
      items: ['Git', 'GitHub', 'VS Code', 'Data Structures & Algorithms', 'OOP', 'AI-Assisted Debugging'],
    },
  ],
  experience: [
    {
      period: '10 Aug 2026 — 10 Nov 2026',
      role: 'AI/ML Intern',
      company: 'Euphoria GenX (techno Exponent)',
      location: 'Kolkata, West Bengal',
      summary:
        'Completed a 3-month certified Internship and Industrial Training program focused on Artificial Intelligence and Machine Learning using Python.',
      highlights: [
        'Worked on the Road Accident Risk Prediction project using machine learning techniques.',
        'Applied Python-based ML workflows from data preprocessing through model evaluation.',
      ],
    },
    {
      period: '2026 — 2027',
      role: 'Web Developer & Hackathon Builder',
      company: 'RKMGEC & National Hackathons',
      location: 'Purulia, West Bengal',
      summary:
        'Active builder across college development initiatives and competitive national/institute hackathons.',
      highlights: [
        'Developer of the RKMGEC fest website (2027).',
        'Won 2nd Place at HACK-VENGERS, TECHLAVYA Ignite 2026 with Smart Hostel Management System.',
        'Participant in Smart India Hackathon 2026 and ISRO Bhartiya Antariksh Hackathon.',
      ],
    },
  ],
  education: [
    {
      period: '2025 — 2028',
      degree: 'B.Tech in Computer Science and Engineering (3rd Year)',
      institution: 'Ramkrishna Mahato Government Engineering College (MAKAUT)',
      location: 'Purulia, West Bengal',
      score: 'CGPA: 6.71',
    },
    {
      period: '2022 — 2025',
      degree: 'Diploma in Computer Science and Technology',
      institution: 'Canning Government Polytechnic',
      location: 'Canning, West Bengal',
      score: 'Percentage: 83%',
    },
  ],
  achievements: [
    '2nd Place, HACK-VENGERS, TECHLAVYA Ignite 2026',
    'Participant, Smart India Hackathon 2026 and ISRO Bhartiya Antariksh Hackathon',
    'Developer of the RKMGEC fest website (2027)',
  ],
};
