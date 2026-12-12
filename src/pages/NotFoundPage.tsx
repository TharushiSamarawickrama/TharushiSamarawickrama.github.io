import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
export default function NotFoundPage() {
  return (
    <section className="container page not-found">
      <p className="gradient-text">404</p>
      <h1>A little off the path.</h1>
      <p>The page you're looking for couldn't be found.</p>
      <Link className="button primary" to="/">
        Back to Home <ArrowUpRight size={18} />
      </Link>
    </section>
  );
}
