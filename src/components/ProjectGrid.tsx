import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, BookOpen, MapPin, Leaf, Sparkles } from "lucide-react";
import { projects, type Project } from "../data/projects";
import { Badges, External, Reveal } from "./Shared";
const icons = [MapPin, BookOpen, Leaf, Sparkles];
export function ProjectArt({ project }: { project: Project }) {
  const Icon = icons[projects.indexOf(project)] || Sparkles;
  return (
    <div className={`project-art ${project.accent}`}>
      <div className="art-grid" />
      <span className="art-number">{project.symbol}</span>
      <Icon size={64} strokeWidth={1} />
      <span className="placeholder-label">
        Concept artwork · Screenshot pending
      </span>
    </div>
  );
}
export default function ProjectGrid() {
  const [category, setCategory] = useState("All Projects");
  const [tech, setTech] = useState("All technologies");
  const filtered = projects.filter(
    (p) =>
      (category === "All Projects" || p.kind === category) &&
      (tech === "All technologies" || p.technologies.includes(tech)),
  );
  return (
    <>
      <div className="filter-bar">
        <div
          className="filter-tabs"
          role="group"
          aria-label="Filter projects by category"
        >
          {["All Projects", "Full Stack", "Websites", "Research"].map((c) => (
            <button
              key={c}
              aria-pressed={category === c}
              className={category === c ? "selected" : ""}
              onClick={() => setCategory(c)}
            >
              {c}
            </button>
          ))}
        </div>
        <label className="technology-filter">
          <span className="sr-only">Filter by technology</span>
          <select value={tech} onChange={(e) => setTech(e.target.value)}>
            {[
              "All technologies",
              ...Array.from(
                new Set(projects.flatMap((p) => p.technologies)),
              ).sort(),
            ].map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </label>
      </div>
      <p className="sr-only" role="status">
        {filtered.length} projects shown
      </p>
      <div className="project-grid">
        {filtered.map((p) => (
          <Reveal key={p.slug}>
            <article className="project-card">
              <Link
                to={`/projects/${p.slug}`}
                aria-label={`View ${p.name} details`}
              >
                <ProjectArt project={p} />
              </Link>
              <div className="project-content">
                <p className="eyebrow">{p.category}</p>
                <Link className="project-title" to={`/projects/${p.slug}`}>
                  <h3>{p.name}</h3>
                  <ArrowUpRight size={23} />
                </Link>
                <p>{p.description}</p>
                <Badges items={p.technologies} />
                <div className="project-links">
                  <Link className="text-link" to={`/projects/${p.slug}`}>
                    View Details <ArrowUpRight size={16} />
                  </Link>
                  {p.github && <External href={p.github}>GitHub</External>}
                  {p.demo && <External href={p.demo}>Live Demo</External>}
                </div>
              </div>
            </article>
          </Reveal>
        ))}
      </div>
      {!filtered.length && (
        <p className="empty-state">
          No projects match these filters. Try another technology or category.
        </p>
      )}
    </>
  );
}
