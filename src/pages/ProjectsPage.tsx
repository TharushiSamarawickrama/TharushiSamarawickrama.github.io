import { SectionTitle } from "../components/Shared";
import ProjectGrid from "../components/ProjectGrid";
export default function ProjectsPage() {
  return (
    <section className="container page section">
      <SectionTitle
        number="WORK"
        kicker="THE PROJECT COLLECTION"
        title="Projects & explorations."
        description="Explore all four projects by category or technology."
      />
      <ProjectGrid />
    </section>
  );
}
