import { Printer } from "lucide-react";
import { personal } from "../data/personal";
import { skills } from "../data/skills";
import { experience } from "../data/experience";
import { projects } from "../data/projects";
import { education } from "../data/education";
export default function ResumePage() {
  return (
    <div className="container page resume-wrap">
      <div className="resume-toolbar">
        <p>Print this CV or save it as a PDF using your browser.</p>
        <button className="button primary" onClick={() => window.print()}>
          <Printer size={17} />
          Download / Print CV
        </button>
      </div>
      <article className="resume">
        <header>
          <h1>{personal.name}</h1>
          <p className="resume-role">Full Stack Developer · Web Developer</p>
          <p>
            {personal.location} ·{" "}
            <a href={`mailto:${personal.email}`}>{personal.email}</a> ·{" "}
            {personal.phone}
          </p>
          <p>
            <a href={personal.github}>github.com/TharushiSamarawickrama</a> ·{" "}
            <a href={personal.linkedin}>LinkedIn profile</a>
          </p>
        </header>
        <section>
          <h2>Profile</h2>
          <p>
            SLIIT undergraduate with six months of Full Stack Developer
            internship experience. Academic examinations completed; expected
            graduation March 2027. {personal.intro}
          </p>
        </section>
        <section>
          <h2>Professional Experience</h2>
          {experience.map((e) => (
            <div key={e.company}>
              <h3>
                {e.role} — {e.company}
              </h3>
              <p>
                {e.period} | {e.arrangement}
              </p>
              <ul>
                {e.responsibilities.map((r) => (
                  <li key={r}>{r}</li>
                ))}
              </ul>
              <p>
                <strong>Technologies:</strong> {e.technologies.join(", ")}
              </p>
            </div>
          ))}
        </section>
        <section>
          <h2>Education</h2>
          <h3>{education.degree}</h3>
          <p>
            {education.university} | {education.period}
          </p>
          <p>
            {education.status}. Expected graduation: {education.graduation}.
          </p>
        </section>
        <section>
          <h2>Technical Skills</h2>
          {skills.map((s) => (
            <p key={s.name}>
              <strong>{s.name}:</strong> {s.items.join(", ")}
            </p>
          ))}
        </section>
        <section>
          <h2>Selected Projects</h2>
          {projects.map((p) => (
            <div className="resume-project" key={p.slug}>
              <h3>{p.name}</h3>
              <p>{p.description}</p>
              {p.role && <p>{p.role}</p>}
              <p>
                <strong>Stack:</strong> {p.technologies.join(", ")}
              </p>
            </div>
          ))}
        </section>
      </article>
    </div>
  );
}
