import type { ReactNode } from "react";
import { motion } from "motion/react";
import { Github, Linkedin, Mail, ArrowUpRight, FileDown } from "lucide-react";
import { Link } from "react-router-dom";
import { personal, settings, asset } from "../data/personal";
export function Reveal({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.08 }}
      transition={{ duration: 0.45 }}
    >
      {children}
    </motion.div>
  );
}
export function SectionTitle({
  number,
  kicker,
  title,
  description,
}: {
  number: string;
  kicker: string;
  title: string;
  description?: string;
}) {
  return (
    <div className="section-heading">
      <div>
        <p className="eyebrow">
          <span>{number} /</span> {kicker}
        </p>
        <h2>{title}</h2>
        {description && <p className="section-description">{description}</p>}
      </div>
      <span className="heading-line" />
    </div>
  );
}
export function Badges({ items }: { items: string[] }) {
  return (
    <div className="badges">
      {items.map((t) => (
        <span key={t}>{t}</span>
      ))}
    </div>
  );
}
export function Socials() {
  return (
    <div className="socials">
      <a
        href={personal.github}
        aria-label="GitHub"
        target="_blank"
        rel="noreferrer"
      >
        <Github size={19} />
      </a>
      <a
        href={personal.linkedin}
        aria-label="LinkedIn"
        target="_blank"
        rel="noreferrer"
      >
        <Linkedin size={19} />
      </a>
      <a href={`mailto:${personal.email}`} aria-label="Email Tharushi">
        <Mail size={19} />
      </a>
    </div>
  );
}
export function CvButton({
  className = "button secondary",
}: {
  className?: string;
}) {
  return settings.cvPdf ? (
    <>
      <a className={className} href={asset(settings.cvPdf)} download>
        <FileDown size={16} />
        Download CV
      </a>
      <Link to="/resume" className="text-link">
        Print CV
      </Link>
    </>
  ) : (
    <Link className={className} to="/resume">
      <FileDown size={16} />
      Download / Print CV
    </Link>
  );
}
export function External({
  href,
  children,
}: {
  href: string;
  children: ReactNode;
}) {
  return (
    <a className="text-link" href={href} target="_blank" rel="noreferrer">
      {children}
      <ArrowUpRight size={16} />
    </a>
  );
}
