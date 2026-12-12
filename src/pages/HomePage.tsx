import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowDown,
  ArrowUpRight,
  MapPin,
  Code2,
  Layers,
  GraduationCap,
  Database,
  Server,
  Layout,
  Wrench,
  CheckCheck,
  Workflow,
  Briefcase,
  ChevronDown,
} from "lucide-react";
import { personal, settings, asset } from "../data/personal";
import { skills } from "../data/skills";
import { experience } from "../data/experience";
import { education } from "../data/education";
import {
  Reveal,
  SectionTitle,
  Socials,
  CvButton,
  Badges,
  External,
} from "../components/Shared";
import ProjectGrid from "../components/ProjectGrid";
import Contact from "../components/Contact";
const skillIcons: Record<string, typeof Code2> = {
  code: Code2,
  layout: Layout,
  server: Server,
  database: Database,
  check: CheckCheck,
  tool: Wrench,
  workflow: Workflow,
};
export default function HomePage() {
  const [missing, setMissing] = useState(false);
  return (
    <>
      <section id="home" className="hero container">
        <div className="hero-copy">
          <Reveal>
            <p className="eyebrow hero-kicker">
              <span className="status-dot" />
              BUILDING IDEAS INTO EXPERIENCES
            </p>
            <p className="hello">Hello, I'm</p>
            <h1>
              Tharushi
              <br />
              <span className="gradient-text">
                Samarawickrama<span className="name-dot">.</span>
              </span>
            </h1>
            <div className="hero-role">
              <span className="role-line" />
              Full Stack Developer
            </div>
            <p className="hero-intro">{personal.intro}</p>
            <p className="location">
              <MapPin size={15} />
              {personal.location}
            </p>
            <div className="hero-buttons">
              <Link className="button primary" to="/?section=projects">
                View My Projects <ArrowUpRight size={18} />
              </Link>
              <Link className="button secondary" to="/?section=contact">
                Contact Me
              </Link>
            </div>
            <div className="hero-social">
              <Socials />
              <span className="vertical-line" />
              <CvButton className="cv-text" />
            </div>
          </Reveal>
        </div>
        <Reveal className="portrait-area">
          <div className="portrait-orbit" />
          <div className="portrait-frame">
            {missing ? (
              <div className="photo-fallback">
                TS<small>Profile photograph coming soon</small>
              </div>
            ) : (
              <img
                src={asset(settings.profileImage)}
                onError={() => setMissing(true)}
                width="640"
                height="853"
                fetchPriority="high"
                alt="Tharushi Samarawickrama, Full Stack Developer"
              />
            )}
            <div className="portrait-shade" />
            <span className="image-caption">
              THOUGHTFUL CODE. MEANINGFUL IMPACT.
            </span>
          </div>
          <div className="floating-tag code-tag">
            <Code2 size={22} />
            <div>
              Full Stack<span>From interface to database</span>
            </div>
          </div>
          <div className="floating-tag degree-tag">
            <GraduationCap size={24} />
            <div>
              SLIIT Undergraduate<span>Class of 2027</span>
            </div>
          </div>
          <span className="portrait-index">01 / THE DEVELOPER</span>
        </Reveal>
        <div className="hero-bottom">
          <div className="stats">
            <div>
              <strong>
                6<span> Months</span>
              </strong>
              <p>Internship Experience</p>
            </div>
            <div>
              <strong>4</strong>
              <p>Featured Projects</p>
            </div>
            <div>
              <strong>2027</strong>
              <p>Expected Graduation</p>
            </div>
          </div>
          <Link className="scroll-cue" to="/?section=about">
            <span>SCROLL TO EXPLORE</span>
            <ArrowDown size={18} />
          </Link>
        </div>
      </section>
      <section id="about" className="section container">
        <SectionTitle
          number="01"
          kicker="A LITTLE ABOUT ME"
          title="Curiosity meets creation."
        />
        <div className="about-layout">
          <Reveal>
            <div className="about-statement">
              <span className="large-quote">“</span>
              <h3>
                I enjoy turning
                <br />
                complex problems into
                <br />
                <span className="gradient-text">thoughtful solutions.</span>
              </h3>
              <p>
                A developer with a learning mindset
                <br />
                and a purpose behind every project.
              </p>
              <div className="signature">
                Tharushi<span> / Developer & lifelong learner</span>
              </div>
            </div>
          </Reveal>
          <Reveal className="about-copy">
            {personal.about.map((p) => (
              <p key={p}>{p}</p>
            ))}
            <div className="about-highlights">
              <span>
                <GraduationCap size={17} />
                Academic foundation
              </span>
              <span>
                <Code2 size={17} />
                Practical development
              </span>
              <span>
                <Layers size={17} />
                Problem solving
              </span>
              <span>
                <ArrowUpRight size={17} />
                Continuous learning
              </span>
            </div>
          </Reveal>
        </div>
      </section>
      <section id="skills" className="section section-tinted">
        <div className="container">
          <SectionTitle
            number="02"
            kicker="MY TOOLKIT"
            title="The tools behind the work."
            description="Technologies I work with to bring ideas to life, from the first interface to the final API."
          />
          <div className="skills-grid">
            {skills.map((s, i) => {
              const Icon = skillIcons[s.icon];
              return (
                <Reveal key={s.name}>
                  <article className={`skill-card panel skill-${i}`}>
                    <span className="skill-icon">
                      <Icon size={23} />
                    </span>
                    <h3>{s.name}</h3>
                    <Badges items={s.items} />
                  </article>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>
      <section id="experience" className="section container">
        <SectionTitle
          number="03"
          kicker="LEARNING BY DOING"
          title="Real work. Real growth."
          description="Hands-on experience building web applications in a professional development environment."
        />
        <div className="timeline">
          {experience.map((e) => (
            <Reveal key={e.company}>
              <article className="experience-card panel">
                <div className="experience-side">
                  <span className="timeline-icon">
                    <Briefcase size={22} />
                  </span>
                  <p className="eyebrow">APR — OCT 2026</p>
                  <p>
                    {e.duration} · {e.arrangement}
                  </p>
                  <span className="status-badge">Completed internship</span>
                </div>
                <div>
                  <div className="experience-heading">
                    <h3>{e.role}</h3>
                    <External href={e.url}>{e.company}</External>
                  </div>
                  <p className="experience-date">
                    {e.period} · {e.type}
                  </p>
                  <p>{e.description}</p>
                  <details open>
                    <summary>
                      Responsibilities <ChevronDown size={16} />
                    </summary>
                    <ul className="check-list">
                      {e.responsibilities.map((r) => (
                        <li key={r}>{r}</li>
                      ))}
                    </ul>
                  </details>
                  <Badges items={e.technologies} />
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </section>
      <section id="projects" className="section section-tinted">
        <div className="container">
          <SectionTitle
            number="04"
            kicker="SELECTED WORK"
            title="Ideas, built into reality."
            description="A selection of web applications, business websites, and research projects from my development journey."
          />
          <ProjectGrid />
          <div className="section-end">
            <Link className="button secondary" to="/projects">
              Explore All Projects <ArrowUpRight size={17} />
            </Link>
            <span>Built with curiosity. Refined through practice.</span>
          </div>
        </div>
      </section>
      <section id="education" className="section container">
        <SectionTitle
          number="05"
          kicker="THE FOUNDATION"
          title="Always a student of technology."
        />
        <Reveal>
          <article className="education-card panel">
            <div className="education-icon">
              <GraduationCap size={34} />
            </div>
            <div>
              <p className="eyebrow">{education.period}</p>
              <h3>{education.degree}</h3>
              <p>{education.university}</p>
              <p className="muted">
                Specialization: {education.specialization}
              </p>
              <div className="education-status">
                <span className="status-badge">{education.status}</span>
                <span>Expected graduation · {education.graduation}</span>
              </div>
            </div>
          </article>
        </Reveal>
      </section>
      <div className="container approach-note">
        <span className="eyebrow">06 / MY APPROACH</span>
        <p>
          Build with purpose.
          <br />
          <span className="gradient-text">Keep learning. Keep creating.</span>
        </p>
        <Code2 size={42} />
      </div>
      <Contact />
    </>
  );
}
