import { href, Link, NavLink, Outlet } from "react-router";

export default function PortfolioLayout() {
  return (
    <>
      <header className="site-bar">
        <div className="site-bar-inner">
          <Link className="site-brand" to={href("/")}>
            Jackson Doyle
          </Link>
          <nav className="site-nav" aria-label="Portfolio">
            <NavLink to={href("/workbench")}>Workbench</NavLink>
            <NavLink to={href("/projects/pulse")}>Pulse</NavLink>
          </nav>
        </div>
      </header>
      <Outlet />
    </>
  );
}
