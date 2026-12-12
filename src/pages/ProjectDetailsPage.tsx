import { Link, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { projects } from "../data/projects";
import { asset } from "../data/personal";
import { Badges, External } from "../components/Shared";
import { ProjectArt } from "../components/ProjectGrid";
import NotFoundPage from "./NotFoundPage";
export default function ProjectDetailsPage() {
  const { slug } = useParams();
  const p = projects.find((p) => p.slug === slug);
  if (!p) return <NotFoundPage />;
  return (
    <article className="container page section project-detail">
      <Link className="text-link" to="/projects">
        <ArrowLeft size={17} />
        Back to Projects
      </Link>
      <p className="eyebrow detail-category">{p.category}</p>
      <h1>
        {p.name}
        <span className="gradient-text" aria-hidden="true">
          .
        </span>
      </h1>
      <p className="detail-intro">{p.description}</p>
      <Badges items={p.technologies} />
      <div className="detail-art">
        <ProjectArt project={p} />
      </div>
      <div className="detail-columns">
        <div>
          <h2>Project overview</h2>
          <p>{p.description}</p>
          <h2>The problem</h2>
          <p>{p.problem}</p>
          <h2>The solution</h2>
          <p>{p.solution}</p>
          {p.role && (
            <>
              <h2>My role & contributions</h2>
              <p>{p.role}</p>
            </>
          )}
        </div>
        <aside className="panel">
          <h2>Key features</h2>
          <ul className="check-list">
            {p.features.map((f) => (
              <li key={f}>{f}</li>
            ))}
          </ul>
          <h2>Technology stack</h2>
          <Badges items={p.technologies} />
          {p.github && <External href={p.github}>GitHub repository</External>}
          {p.demo && <External href={p.demo}>Live demo</External>}
        </aside>
      </div>
      <h2>Screenshot gallery</h2>
      {p.screenshots.length ? (
        <div className="gallery">
          {p.screenshots.map((s, i) => (
            <img
              src={asset(s)}
              key={s}
              loading="lazy"
              alt={`${p.name} application screenshot ${i + 1}`}
            />
          ))}
        </div>
      ) : (
        <div className="screenshot-placeholder">
          <span>SCREENSHOTS COMING SOON</span>
          <p>Verified project screenshots will be added here.</p>
          {p.slug === "streetlight-fix" && (
            <small>
              Only approved, non-confidential materials will be shared.
            </small>
          )}
        </div>
      )}
    </article>
  );
}
