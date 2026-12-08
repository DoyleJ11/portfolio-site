import { href, Link } from "react-router";
import "./site-footer.css";

const email = "jackconnerdoyle@gmail.com";

export function SiteFooter() {
  return (
    <footer
      className="site-footer"
      id="contact"
      aria-labelledby="footer-heading"
    >
      <div className="page-width">
        <div className="site-footer-grid">
          <div className="footer-intro">
            <h2 id="footer-heading">Let’s work together.</h2>
            <p className="footer-availability">
              I’m looking for frontend and full-stack software engineering
              roles.
            </p>
          </div>

          <div className="footer-resume">
            <h3>Résumé</h3>
            <a
              className="footer-resume-link"
              href="/Doyle_Resume.pdf"
              target="_blank"
              rel="noopener noreferrer"
            >
              View my résumé <span aria-hidden="true">↗</span>
              <span className="footer-sr-only"> (PDF, opens in a new tab)</span>
            </a>
            <p>Experience, projects &amp; skills.</p>
            <span className="footer-file-detail">PDF · 1 page</span>
          </div>

          <nav className="footer-navigation" aria-label="Footer navigation">
            <h3>Explore</h3>
            <ul>
              <li>
                <Link to={href("/")}>Home</Link>
              </li>
              <li>
                <Link to={`${href("/workbench")}#case-studies`}>
                  Case studies
                </Link>
              </li>
              <li>
                <Link to={`${href("/workbench")}#about`}>About me</Link>
              </li>
            </ul>
          </nav>

          <div className="footer-contact">
            <h3>Say hello</h3>
            <a className="footer-email" href={`mailto:${email}`}>
              {email}
            </a>
            <div className="footer-socials">
              <a
                href="https://github.com/DoyleJ11"
                target="_blank"
                rel="noopener noreferrer"
              >
                GitHub <span aria-hidden="true">↗</span>
                <span className="footer-sr-only"> (opens in a new tab)</span>
              </a>
              <a
                href="https://www.linkedin.com/in/jack-c-doyle/"
                target="_blank"
                rel="noopener noreferrer"
              >
                LinkedIn <span aria-hidden="true">↗</span>
                <span className="footer-sr-only"> (opens in a new tab)</span>
              </a>
            </div>
          </div>
        </div>

        <div className="site-footer-bottom">
          <span>© 2026 Jackson Doyle</span>
          <a href="#page-top">
            Back to top <span aria-hidden="true">↑</span>
          </a>
        </div>
      </div>
    </footer>
  );
}
