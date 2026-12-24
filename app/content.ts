import type { StaticImageData } from "next/image";
import alamElDecorat from "./images/work/alam-el-decorat.webp";
import darMal from "./images/work/dar-mal.webp";
import tarekKhattab from "./images/work/tarek-khattab.webp";

export const profile = {
  name: "Ahmed Ali",
  email: "ahmedali1342001@gmail.com",
  phone: "+20 115 573 3365",
  location: "Cairo, Egypt",
  linkedin: "https://www.linkedin.com/in/ahmed-ali-254813240/",
  github: "https://github.com/ahmedalix134",
  resume: "/Ahmed_Ali_Resume.pdf",
};

/** Two halves, so that the line always breaks between them. */
export const slogan = [
  "I make ordinary interfaces great,",
  "and great\u00a0ones unforgettable.",
];

/*
 * Everything below is also in resume/Ahmed_Ali_Resume.docx and its PDF in public.
 * Change them together.
 */
export const summary =
  "I’m a front-end developer specializing in React.js and Next.js, with three live client websites. I build responsive web applications with JavaScript and TypeScript. In my current role I cut ERP page load time by about 30% and user steps by about 20%. I’m an accounting graduate, so I understand the ERP and financial products I work on.";

export const experience = {
  company: "National Quality",
  title: "Front-End Developer",
  period: "Jul 2025 to present",
  points: [
    "Improved ERP dashboard UI/UX and navigation, reducing user interaction steps by about 20%.",
    "Developed more than 5 dashboard modules for the ERP system used by internal teams.",
    "Reduced page load time by about 30% and improved rendering stability on large datasets, using lazy loading for dropdowns and large components.",
    "Integrated database-driven features with backend systems, working with SQL queries, C# and reporting.",
  ],
};

export type Project = {
  name: string;
  kind: string;
  technologies: string;
  points: string[];
  url: string;
  domain: string;
  image: StaticImageData;
};

export const projects: Project[] = [
  {
    name: "Alam El Decorat",
    kind: "Marble and wood products platform",
    technologies: "React.js, Next.js, Tailwind CSS",
    points: [
      "Designed and developed the UI, with responsive pages, advanced animations and interactive elements.",
      "Improved product discovery and site structure across sections and services.",
    ],
    url: "https://www.alameldecorat.com/",
    domain: "alameldecorat.com",
    image: alamElDecorat,
  },
  {
    name: "Tarek Khattab",
    kind: "Interior and woodwork company website",
    technologies: "React.js, Next.js, Tailwind CSS",
    points: [
      "Developed pages for services, gallery and company profile, with dynamic content from APIs.",
      "Developed one feature end to end using an AI agent.",
    ],
    url: "https://tarekkhattab.com/ar",
    domain: "tarekkhattab.com",
    image: tarekKhattab,
  },
  {
    name: "Naif Office",
    kind: "Consulting and legal accounting platform",
    technologies: "React.js, Redux, i18next",
    points: [
      "Designed and developed the UI, with responsive layouts for dashboards and service pages.",
      "Collaborated with a team through GitHub.",
    ],
    url: "https://darmal.sa/ar",
    domain: "darmal.sa",
    image: darMal,
  },
];

export const storesDashboard = {
  name: "Retail Stores Dashboard",
  kind: "Inventory and sales for multiple branches",
  technologies: "JavaScript, PHP, Blade, Bootstrap",
  points: [
    "Built a multi-store dashboard for inventory and sales across branches, supporting 3+ workflows.",
    "Added new modules, optimized heavy UI rendering, and implemented Arabic/English switching (i18n).",
  ],
};

export const personalProject = {
  name: "Full-Stack Ecommerce Store",
  technologies: "Next.js, TypeScript",
  points: [
    "Built a store where users sign up, browse products, manage a cart, place orders and list their own products with image upload. Payment is not connected.",
    "Used Next.js server actions with MongoDB, Zod form validation, Zustand cart state and Tailwind CSS.",
  ],
  url: "https://github.com/ahmedalix134/full-stack-ecommerce",
};

export const skills: { group: string; items: string[] }[] = [
  {
    group: "Languages",
    items: ["JavaScript (ES6+)", "TypeScript", "HTML5", "CSS3"],
  },
  {
    group: "Frameworks and Libraries",
    items: ["React.js", "Next.js", "Tailwind CSS", "Motion", "Bootstrap", "shadcn/ui"],
  },
  {
    group: "State and Data",
    items: ["Redux", "Zustand", "React Query", "REST API integration"],
  },
  {
    group: "Performance and UI",
    items: [
      "Lazy loading",
      "Caching",
      "Memoization",
      "Rendering optimization",
      "Responsive design",
      "i18n",
    ],
  },
  {
    group: "Tools and Backend",
    items: [
      "Git",
      "GitHub",
      "VS Code",
      "Figma",
      "SQL (basics)",
      "C# (basics)",
      "Reports and data handling",
    ],
  },
];

export const education = {
  degree: "Bachelor’s Degree in Accounting and Finance",
  school: "Cairo University, Faculty of Commerce, English Section",
  detail: "Class of 2023. Grade: Very Good.",
};
