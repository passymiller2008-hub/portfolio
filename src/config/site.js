import heroImage from "@/assets/hero.jpg";
import portraitImage from "@/assets/dp.jpg";
import aboutImage from "@/assets/nicholus.jpg";
import greatRidesImage from "@/assets/great-rides.png";

// Edit personal information and projects here. Other components read this file.
export const siteConfig = {
  name: "Asaasira Nicholus",
  shortName: "AN",
  title: "Full-Stack Developer",
  email: "passymiller2008@gmail.com",
  location: "Remote · Worldwide",
  availability: "Open to work",
  heroImage,
  portraitImage,
  aboutImage,
  greatRidesImage,
  headline: "I build digital experiences that solve real problems.",
  introduction:
    "Full-stack developer focused on creating modern, scalable, and user-friendly web applications. I turn ideas into functional products, from polished frontends to robust backends.",
  roles: [
    "Full-Stack Developer",
    "React Specialist",
    "UI Engineer",
    "Problem Solver",
  ],
  socials: [
    { label: "GitHub", href: "https://github.com/" },
    { label: "X", href: "https://x.com/" },
    { label: "Facebook", href: "https://facebook.com/" },
  ],
};

export const focusAreas = [
  {
    title: "Web Development",
    description: "Building responsive, accessible digital experiences.",
  },
  {
    title: "STEM & Robotics",
    description: "Exploring ideas where creative design meets technology.",
  },
  {
    title: "Innovation",
    description: "Turning ambitious concepts into practical solutions.",
  },
];

export const skills = [
  { category: "Frontend", items: ["React", "JavaScript", "HTML", "CSS", "Tailwind CSS"] },
  { category: "Backend", items: ["Web application development", "API integration"] },
  { category: "Programming", items: ["JavaScript", "Responsive UI"] },
  { category: "Tools & Workflow", items: ["Git", "Vite", "Cloudflare Workers"] },
  { category: "Design", items: ["UI/UX", "Accessibility", "Responsive design"] },
];

export const projects = [
  {
    title: "Molecule Restaurant",
    description:
      "A premium restaurant website concept designed to present the brand, menu, and dining experience.",
    technologies: ["React", "Tailwind CSS", "JavaScript"],
    category: "Web Development",
    role: "Design & frontend development",
    liveUrl: "",
    sourceUrl: "",
  },
  {
    imageUrl: greatRidesImage,
    description:
      "A responsive transportation-themed web experience built to present a polished, easy-to-navigate interface.",
    technologies: ["JavaScript", "HTML", "CSS"],
    category: "Web Development",
    role: "Backend & frontend development",
    liveUrl: "https://index-bay-nine.vercel.app/  ",
    sourceUrl: "",
  },
  {
    title: "STEM & Robotics",
    description:  
      "A project concept exploring the presentation of creative technology and STEM-focused ideas.",
    technologies: ["JavaScript", "React", "Tailwind CSS"],
    category: "Web Experience",
    role: "Design & frontend development",
    liveUrl: "",
    sourceUrl: "",
  },
];

export const services = [
  {
    title: "Frontend Engineering",
    description: "Modern interfaces that feel fast, clear, and deliberate across every screen.",
  },
  {
    title: "Full-Stack Applications",
    description: "End-to-end web experiences with practical architecture and maintainable code.",
  },
  {
    title: "Responsive UI Development",
    description: "Accessible layouts engineered for phones, tablets, laptops, and large displays.",
  },
  {
    title: "Interactive Experiences",
    description: "Purposeful motion and interaction that strengthen content instead of distracting from it.",
  },
];

export const experience = [
  {
    label: "Learning",
    title: "Build strong foundations",
    text: "Developing practical fluency across frontend, backend, and design fundamentals.",
  },
  {
    label: "Building",
    title: "Turn ideas into interfaces",
    text: "Creating responsive projects that combine clear structure, useful interaction, and visual intent.",
  },
  {
    label: "Looking ahead",
    title: "Solve beyond the familiar",
    text: "Using curiosity, STEM, and robotics as directions for continued experimentation and growth.",
  },
];
