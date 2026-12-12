export interface Project {
  slug: string;
  name: string;
  category: string;
  kind: string;
  description: string;
  features: string[];
  technologies: string[];
  problem: string;
  solution: string;
  role?: string;
  github?: string;
  demo?: string;
  screenshots: string[];
  symbol: string;
  accent: string;
}
export const projects: Project[] = [
  {
    slug: "streetlight-fix",
    name: "Streetlight Fix",
    category: "Internship Project / Full Stack Web Application",
    kind: "Full Stack",
    description:
      "A streetlight reporting and maintenance management system designed to support municipal operations and improve streetlight issue reporting, repair coordination, and maintenance tracking.",
    features: [
      "Streetlight issue reporting",
      "Interactive map integration",
      "Maintenance tracking",
      "Repair team dashboard",
      "Reporting functionality",
    ],
    technologies: ["Laravel", "React", "Google Maps API", "SQLite"],
    problem:
      "Municipal streetlight issues need a structured way to be reported, coordinated, and tracked through repair.",
    solution:
      "A reporting and maintenance platform connecting issue reports, map locations, and repair workflows.",
    role: "Contributor to the internship project at IT Qubes. Individual feature ownership is not specified.",
    screenshots: [],
    symbol: "01",
    accent: "blue",
  },
  {
    slug: "poth-pola",
    name: "Poth Pola",
    category: "Full Stack Web Application / Online Marketplace",
    kind: "Full Stack",
    description:
      "An online book marketplace designed to connect customers and book sellers through a structured platform featuring customer, seller, and back-office management functionality.",
    features: [
      "Book and product browsing",
      "Customer management",
      "Seller management",
      "Shop and branch management",
      "Add-to-bag functionality",
      "Back-office operations",
    ],
    technologies: [
      "Laravel",
      "React",
      "TypeScript",
      "Inertia.js",
      "Vite",
      "SQLite",
    ],
    problem:
      "Book buyers and sellers need a structured platform for browsing and managing marketplace operations.",
    solution:
      "A book marketplace with customer, seller, shop, branch, and back-office functionality.",
    screenshots: [],
    symbol: "02",
    accent: "purple",
  },
  {
    slug: "gymmy-foods",
    name: "Gymmy Foods",
    category: "Business Website",
    kind: "Websites",
    description:
      "A modern and responsive business website developed for Gymmy Foods, a health-focused food brand promoting cleaner food choices and healthier living.",
    features: [
      "Responsive business landing page",
      "Brand and product presentation",
      "Customer inquiry interface",
      "GitHub Pages deployment",
    ],
    technologies: ["HTML5", "CSS3", "JavaScript", "GitHub Pages"],
    problem:
      "A health-focused food brand needs a clear online presentation of its brand and products.",
    solution:
      "A responsive business website presenting the brand, products, and customer inquiry interface.",
    screenshots: [],
    symbol: "03",
    accent: "green",
  },
  {
    slug: "fitnourish-ai",
    name: "FitNourish.AI",
    category: "Final Year Research Project / AI-Powered Mobile Application",
    kind: "Research",
    description:
      "An AI-powered health and nutrition application developed as a final-year research project to provide personalized nutrition recommendations, meal analysis, and meal planning assistance.",
    features: [
      "Personalized nutrition recommendations",
      "AI-powered meal analysis",
      "Meal planning",
      "Machine learning-based nutrient prediction",
      "Mobile application interface",
      "Backend API integration",
    ],
    technologies: [
      "React Native",
      "Python",
      "FastAPI",
      "Machine Learning",
      "XGBoost",
      "PostgreSQL",
    ],
    problem:
      "Nutrition planning benefits from personalized recommendations and accessible meal analysis.",
    solution:
      "A mobile application combining meal analysis, nutrition recommendations, and meal planning with a backend API.",
    role: "Final-year group research project. Individual responsibilities and model evaluation results await confirmation.",
    screenshots: [],
    symbol: "04",
    accent: "pink",
  },
];
