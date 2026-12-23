import type { StaticImageData } from "next/image";
import alamElDecorat from "./images/work/alam-el-decorat.webp";
import darMal from "./images/work/dar-mal.webp";
import tarekKhattab from "./images/work/tarek-khattab.webp";

export const profile = {
  name: "Ahmed Ali",
  email: "ahmedali1342001@gmail.com",
  linkedin: "https://www.linkedin.com/in/ahmed-ali-254813240/",
  github: "https://github.com/ahmedalix134",
  resume: "/Ahmed_Ali_Resume.pdf",
};

export const summary =
  "Front-End Developer specializing in React.js and Next.js with hands-on experience building responsive and scalable web applications using JavaScript, HTML, and CSS. Passionate about building clean, user-focused interfaces and improving performance and UX. Strong ability to collaborate in teams and quickly adapt to new technologies and backend integration workflows.";

export const experience = {
  company: "National Quality",
  title: "Front-End Developer",
  period: "Jul 2025 to present",
  points: [
    "Improved ERP dashboard UI/UX, reducing user interaction steps by ~20% and enhancing navigation efficiency.",
    "Developed 5+ dashboard modules for the ERP system used by internal teams, improving workflow efficiency.",
    "Optimized page performance, reducing load time by ~30% and improving rendering stability on large datasets.",
    "Implemented lazy loading for dropdowns and large components to improve performance.",
    "Collaborated with backend systems and integrated database-driven features.",
    "Collaborated on feature development and system improvements.",
  ],
  gained: [
    "SQL queries and database structure",
    "C# fundamentals",
    "Reporting systems and data handling",
  ],
};

export type Project = {
  name: string;
  kind: string;
  points: string[];
  url: string;
  domain: string;
  image: StaticImageData;
};

export const storesDashboard = {
  name: "Retail Stores Dashboard",
  kind: "Latest freelance project",
  points: [
    "Built a multi-store dashboard managing inventory and sales for multiple branches, supporting 3+ business workflows.",
    "Built and extended multiple dashboard modules and new pages to support new business workflows.",
    "Improved system performance and optimized heavy UI rendering.",
    "Implemented Arabic/English language switching (i18n support).",
  ],
  technologies: "JavaScript, PHP, Blade, Bootstrap",
};

export const projects: Project[] = [
  {
    name: "Tarek Khattab",
    kind: "Interior and woodwork company website",
    points: [
      "Developed a professional corporate website for showcasing company services.",
      "Built UI pages for services, gallery, and company profile.",
      "Integrated APIs for dynamic content rendering where required.",
      "Developed an end-to-end feature using an AI agent.",
    ],
    url: "https://tarekkhattab.com/ar",
    domain: "tarekkhattab.com",
    image: tarekKhattab,
  },
  {
    name: "Naif Office",
    kind: "Consulting and legal accounting platform",
    points: [
      "Designed and developed the UI for a financial and legal service platform.",
      "Built responsive layouts for dashboards and service pages.",
      "Improved UI structure and user experience across pages.",
      "Collaborated with the team using GitHub version control.",
    ],
    url: "https://darmal.sa/ar",
    domain: "darmal.sa",
    image: darMal,
  },
  {
    name: "Alam El Decorat",
    kind: "Marble and wood products platform",
    points: [
      "Designed and developed a modern UI for a marble and wood products platform.",
      "Built responsive product showcase pages with a unique and engaging visual presentation.",
      "Implemented advanced animations and interactive UI elements to enhance user experience.",
      "Improved product discovery and overall website structure across sections and services.",
    ],
    url: "https://www.alameldecorat.com/",
    domain: "alameldecorat.com",
    image: alamElDecorat,
  },
];

export const skills: { group: string; items: string[] }[] = [
  {
    group: "Core Technologies",
    items: [
      "HTML5",
      "CSS3",
      "JavaScript (ES6+)",
      "TypeScript",
      "User Interface Design",
      "Front-End Development",
    ],
  },
  {
    group: "Frameworks & Libraries",
    items: ["React.js", "Next.js", "Bootstrap", "Tailwind CSS", "shadcn/ui"],
  },
  {
    group: "State Management & Data Fetching",
    items: ["Zustand", "Redux", "React Query (server state and caching)"],
  },
  {
    group: "Performance & Optimization",
    items: [
      "Lazy Loading",
      "Caching Strategies",
      "Rendering Optimization",
      "Memoization",
      "Reducing Re-renders",
    ],
  },
  {
    group: "Integration & Tools",
    items: ["REST APIs Integration", "Git", "GitHub", "VS Code", "Figma"],
  },
  {
    group: "Backend Exposure",
    items: ["SQL Basics", "C# Basics", "Reports & Data Handling"],
  },
  {
    group: "Personal Skills",
    items: [
      "Problem Solving",
      "Team Collaboration",
      "Critical Thinking",
      "Time Management",
      "Fast Learning",
      "Attention to UI Detail",
    ],
  },
];

export const education = {
  degree: "Bachelor’s Degree in Accounting & Finance",
  school: "Cairo University, Faculty of Commerce, English Section",
  detail: "Class of 2023. Grade: Very Good.",
};
