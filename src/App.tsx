import { lazy, Suspense, useEffect } from "react";
import { Route, Routes, useLocation } from "react-router-dom";
import { Header, Footer } from "./components/Layout";
import HomePage from "./pages/HomePage";
import { personal } from "./data/personal";
const ProjectsPage = lazy(() => import("./pages/ProjectsPage"));
const ProjectDetailsPage = lazy(() => import("./pages/ProjectDetailsPage"));
const ResumePage = lazy(() => import("./pages/ResumePage"));
const NotFoundPage = lazy(() => import("./pages/NotFoundPage"));
function PageEffects() {
  const { pathname, search, key } = useLocation();
  useEffect(() => {
    const section = new URLSearchParams(search).get("section");
    if (pathname === "/" && section) {
      document
        .getElementById(section)
        ?.scrollIntoView({
          behavior: window.matchMedia("(prefers-reduced-motion: reduce)")
            .matches
            ? "instant"
            : "smooth",
        });
    } else window.scrollTo({ top: 0, behavior: "instant" });
    const name =
      pathname === "/resume"
        ? "CV"
        : pathname === "/projects"
          ? "Projects"
          : pathname.startsWith("/projects/")
            ? pathname.split("/").at(-1)?.replaceAll("-", " ")
            : "Full Stack Developer";
    document.title = `${personal.name} | ${name}`;
  }, [pathname, search, key]);
  return null;
}
export default function App() {
  return (
    <>
      <a
        className="skip-link"
        href="#main-content"
        onClick={(e) => {
          e.preventDefault();
          document.getElementById("main-content")?.focus();
        }}
      >
        Skip to content
      </a>
      <Header />
      <PageEffects />
      <main id="main-content" tabIndex={-1}>
        <Suspense
          fallback={
            <div className="container page" role="status">
              Loading…
            </div>
          }
        >
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/projects" element={<ProjectsPage />} />
            <Route path="/projects/:slug" element={<ProjectDetailsPage />} />
            <Route path="/resume" element={<ResumePage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Suspense>
      </main>
      <Footer />
    </>
  );
}
