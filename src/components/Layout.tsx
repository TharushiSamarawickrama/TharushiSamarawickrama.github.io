import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Moon, Sun, Menu, X, ArrowUp } from "lucide-react";
import { personal } from "../data/personal";
import { Socials, CvButton } from "./Shared";
const sections = [
  "Home",
  "About",
  "Skills",
  "Experience",
  "Projects",
  "Education",
  "Contact",
];
export function Header() {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("home");
  const [theme, setTheme] = useState(
    document.documentElement.dataset.theme || "dark",
  );
  const location = useLocation();
  useEffect(() => {
    setOpen(false);
    if (location.pathname !== "/") return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(e.target.id);
      },
      { rootMargin: "-15% 0px -65% 0px" },
    );
    document
      .querySelectorAll("main section[id]")
      .forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [location.pathname]);
  useEffect(() => {
    if (!open) return;
    const escape = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        document.getElementById("menu-toggle")?.focus();
      }
    };
    document.addEventListener("keydown", escape);
    return () => document.removeEventListener("keydown", escape);
  }, [open]);
  function toggle() {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem("theme", next);
    } catch {
      /* Disabled storage. */
    }
  }
  return (
    <header className="site-header">
      <div className="nav-wrap">
        <Link className="brand" to="/?section=home">
          Tharushi<span>.dev</span>
          <span className="brand-dot" />
        </Link>
        <nav
          id="main-navigation"
          aria-label="Main navigation"
          className={open ? "navigation open" : "navigation"}
        >
          {sections.map((s) => (
            <Link
              key={s}
              onClick={() => setOpen(false)}
              className={
                location.pathname === "/" && active === s.toLowerCase()
                  ? "active"
                  : ""
              }
              aria-current={
                location.pathname === "/" && active === s.toLowerCase()
                  ? "location"
                  : undefined
              }
              to={`/?section=${s.toLowerCase()}`}
            >
              {s}
            </Link>
          ))}
        </nav>
        <div className="nav-actions">
          <button
            className="icon-button"
            onClick={toggle}
            aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
          >
            {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
          </button>
          <div className="nav-cv">
            <CvButton className="cv-text" />
          </div>
          <button
            id="menu-toggle"
            className="icon-button menu-toggle"
            aria-label={open ? "Close navigation" : "Open navigation"}
            aria-expanded={open}
            aria-controls="main-navigation"
            onClick={() => setOpen(!open)}
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </div>
    </header>
  );
}
export function Footer() {
  return (
    <footer className="container">
      <div className="footer-top">
        <div>
          <Link className="brand" to="/?section=home">
            Tharushi<span>.dev</span>
          </Link>
          <p>
            {personal.name}
            <br />
            Full Stack Developer
          </p>
        </div>
        <div className="footer-links">
          <Link to="/?section=about">About</Link>
          <Link to="/projects">Projects</Link>
          <Link to="/?section=contact">Contact</Link>
          <Link to="/resume">CV</Link>
        </div>
        <Socials />
      </div>
      <div className="footer-bottom">
        <small>
          © {new Date().getFullYear()} {personal.name}. All rights reserved.
        </small>
        <Link to="/?section=home" className="text-link">
          Back to top <ArrowUp size={15} />
        </Link>
      </div>
    </footer>
  );
}
