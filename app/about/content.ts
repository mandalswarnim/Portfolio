// Content for the /about page (layout is in page.tsx). Facts must match the CV in public/.

import { CV_PATH, GITHUB_URL, LINKEDIN_URL } from "@/lib/site";

// Rows of the hero card.
export const facts = [
  { label: "Location", value: "London, United Kingdom" },
  { label: "Education", value: "MSc Software Engineering, UWL — Distinction" },
  { label: "Contact", value: "Send me a message", href: "/contact" },
  { label: "GitHub", value: "mandalswarnim", href: GITHUB_URL },
  { label: "LinkedIn", value: "swarnim-mandal", href: LINKEDIN_URL },
  ...(CV_PATH ? [{ label: "CV", value: "Download PDF", href: CV_PATH }] : []),
];

export const skills = [
  { category: "Languages", items: ["Python", "TypeScript", "JavaScript", "SQL"] },
  {
    category: "Backend & APIs",
    items: [
      "Node.js",
      "Express",
      "FastAPI",
      "Django REST Framework",
      "REST API design",
      "WebSockets",
      "Webhooks",
      "Zod",
    ],
  },
  { category: "Databases", items: ["PostgreSQL", "Prisma ORM", "MySQL", "MongoDB"] },
  {
    category: "AI & Machine Learning",
    items: [
      "OpenAI API",
      "Deepgram",
      "ElevenLabs",
      "Twilio ConversationRelay",
      "PyTorch",
      "scikit-learn",
      "pandas",
      "NumPy",
      "TensorFlow / Keras",
      "Hugging Face",
      "Captum",
    ],
  },
  { category: "Frontend", items: ["React", "Next.js", "Tailwind CSS", "Three.js"] },
  {
    category: "Testing & Delivery",
    items: ["Git", "GitHub Actions (CI/CD)", "Vitest", "ESLint", "Strict TypeScript", "Docker", "Vercel", "Jira"],
  },
];

export const timeline = [
  {
    period: "Feb 2025 — Jul 2026",
    role: "MSc Software Engineering",
    org: "University of West London",
    location: "London, England",
    type: "education",
    points: [
      "Completed with Distinction.",
      "Dissertation: deep-learning predictive maintenance for military UAV fleets (LSTM, 1D-CNN, Transformer) — the basis of ARES PdM.",
    ],
  },
  {
    period: "Feb 2025 — Present",
    role: "Receptionist, Front of House",
    org: "The Oriental Club",
    location: "London, UK",
    type: "work",
    points: [
      "Wrote four standard operating procedures that the front-of-house team has adopted.",
      "Use Salesforce, SevenRooms and Cloudbeds daily at a London private members’ club.",
      "Produce daily reconciliation reports and weekly bedroom-revenue forecasts for management.",
      "Engage with high-profile members including diplomats and business leaders, strengthening stakeholder communication.",
    ],
  },
  {
    period: "Feb 2025 — Present",
    role: "Business Development Manager (part-time)",
    org: "Elite Professionals Team Ltd",
    location: "London, UK",
    type: "work",
    points: [
      "Won staffing contracts with hospitality clients including InterContinental London – The O2 and London Marriott Hotel Marble Arch.",
      "Agree each client’s staffing requirements and supply trained staff to meet them.",
    ],
  },
  {
    period: "Jan 2024 — Dec 2024",
    role: "Full-Stack Developer",
    org: "Aankhijhyal Technologies",
    location: "Pokhara, Nepal",
    type: "work",
    points: [
      "Built responsive React interfaces backed by Django REST APIs as part of a 15–20 person team delivering outsourced software for a US healthcare client.",
      "Optimised the database queries behind key pages, contributing to a 12% reduction in their page-load times.",
      "Shipped production releases through GitHub Actions CI/CD pipelines, and diagnosed and fixed defects across the front end, API and database layers.",
    ],
  },
  {
    period: "Sep 2023 — Dec 2023",
    role: "UI Designer (Internship)",
    org: "Eversoft Group",
    location: "Pokhara, Nepal",
    type: "work",
    points: ["Designed user interfaces for projects built with Node.js and Flutter."],
  },
  {
    period: "Sep 2023 — Dec 2023",
    role: "Private Tutor — Grade 12",
    org: "Independent",
    location: "Pokhara, Nepal",
    type: "work",
    points: [
      "Delivered targeted instruction in Chemistry and Nepali, achieving a 100% NEB exam pass rate.",
      "Created customised study materials aligned with the NEB curriculum to address individual learning gaps.",
    ],
  },
  {
    period: "Apr 2022 — Jun 2022",
    role: "Data Analyst (Internship)",
    org: "Scertus",
    location: "Remote, Bengaluru, India",
    type: "work",
    points: [
      "Automated the extraction and cleaning of client datasets in Python (pandas).",
      "Built scikit-learn predictive models and statistical analyses to benchmark client business performance.",
    ],
  },
  {
    period: "Aug 2018 — Apr 2023",
    role: "B.Tech Computer Science & Engineering",
    org: "Jawaharlal Nehru Technological University Kakinada",
    location: "Kakinada, India",
    type: "education",
    points: [
      "First Class (CGPA 7.3/10). Comprehensive coursework across software engineering, algorithms, and emerging technologies.",
    ],
  },
];
