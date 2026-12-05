module.exports = {
  name: 'Sai Sumanth Reddy Kachi',
  role: 'AI Software Engineer',
  summary: 'Software engineer turned AI engineer with an MS in Information Systems from UMBC (3.85 GPA) and a BS from DSI (3.77 GPA). 5+ years of production experience across React, Node.js, and Python, now building RAG pipelines, multi-agent orchestration, and eval-driven LLM systems.',
  contact: {
    email: 'saisumanthreddy216@gmail.com',
    github: 'https://github.com/sumanth-14',
    linkedin: 'https://linkedin.com/in/sumanth14'
  },
  experience: [
    {
      company: 'Minnodi LLC', role: 'AI Engineer', dates: '2025 – present',
      highlights: 'Ships healthcare portals with pgvector retrieval and Claude-generated clinical summaries for 1,500+ patient records.'
    },
    {
      company: 'RSM US LLP', role: 'Software Engineer', dates: '2022 – 2024',
      highlights: 'Owned an employee transportation platform serving 5,000+ employees across five offices.'
    },
    {
      company: 'Cognizant', role: 'Software Engineer', dates: 'Mar 2022 – Jul 2022',
      highlights: 'Built a React alerts dashboard for a global banking client\'s compliance team. Rewrote a transaction-data endpoint in Node.js, cutting response time from 6s to under 1.5s. Added Redis caching, improving load speed ~40%.'
    },
    {
      company: 'Schaffen Softwares', role: 'Software Engineer', dates: 'Aug 2020 – Jan 2022',
      highlights: 'Built the React UI for five client web applications, including a real-time fleet dispatch dashboard and an education portal. Built a shared library of 7+ core components adopted across 3 parallel projects.'
    }
  ],
  projects: [
    {
      name: 'KeyFit', desc: 'Multi-agent resume tailoring platform: a stateless six-agent LLM pipeline on NVIDIA NIM where each agent makes one scoped call, with validation enforcing that every selected bullet traces back to the user\'s own profile. LangSmith tracing holding a 0.8 average rubric score.',
      tech: 'Next.js, FastAPI, NVIDIA NIM, Docker, Pydantic, Pytest, LangSmith',
      live: 'https://keyfit-tau.vercel.app', github: 'https://github.com/sumanth-14/keyfit'
    },
    {
      name: 'Kernel', desc: 'Multi-agent SDLC orchestration framework coordinating 8 role-specialized Claude agents across 3 phase-gated stages, with mandatory human approval gates and a full audit trail. Published as a cross-IDE agent skill and Claude Code plugin, drawing 30+ clones and 50+ unique visitors every two weeks. 93% workflow completion across phase-gated runs.',
      tech: 'Python, Claude API, Agent Orchestration, System Design',
      github: 'https://github.com/sumanth-14/kernel-dlc'
    },
    {
      name: 'Invenio', desc: 'Full-stack job discovery platform monitoring 20+ companies across 9 applicant tracking systems, detecting each ATS and running a matching scraping strategy. Resilient scraping via isolated browser sessions, user-agent rotation, and randomized delays. Gemini API layer scores job-to-resume fit.',
      tech: 'React, Node.js, Puppeteer, Supabase, Gemini API, Nodemailer',
      github: 'https://github.com/sumanth-14/Invenio'
    },
    {
      name: 'We Zaap', desc: 'AI interview simulator (co-built), taken from a hackathon prototype to a React/FastAPI app generating role-specific question sets across 10 job roles for 50+ users. pgvector + Sentence-Transformers retrieval returns context in under 200ms. Migrated scoring from GPT-4o-mini to GPT-5.4.',
      tech: 'React, FastAPI, pgvector, Sentence-Transformers, GPT-5.4',
      live: 'https://we-zaap.vercel.app', github: 'https://github.com/sumanth-14/WeZaap'
    }
  ],
  skills: {
    'AI & LLM': ['Claude API', 'OpenAI', 'RAG', 'pgvector', 'Ragas', 'LangSmith', 'NVIDIA NIM', 'Gemini API'],
    'Backend': ['Python', 'FastAPI', 'Node.js', 'Express', '.NET', 'C#'],
    'Frontend': ['React', 'TypeScript', 'Next.js', 'Tailwind', 'JavaScript'],
    'Cloud': ['Azure', 'Docker', 'AWS', 'GCP', 'Power Automate', 'Supabase'],
    'Data': ['PostgreSQL', 'MongoDB', 'Redis', 'Azure SQL', 'Supabase']
  }
};
