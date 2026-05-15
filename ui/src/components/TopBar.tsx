import { FilePlus2, GitBranch, TerminalSquare } from "lucide-react";
import { Link, NavLink } from "react-router-dom";

export function TopBar() {
  return (
    <header className="top-bar">
      <Link className="brand" to="/" aria-label="PipeCall Home">
        <TerminalSquare size={20} aria-hidden="true" />
        <span>PipeCall</span>
      </Link>

      <nav className="top-nav" aria-label="Primary">
        <NavLink to="/new" className={({ isActive }) => `top-nav-link${isActive ? " is-active" : ""}`}>
          <FilePlus2 size={16} aria-hidden="true" />
          新建文件
        </NavLink>
      </nav>

      <a className="icon-link" href="https://github.com/" aria-label="GitHub" title="GitHub">
        <GitBranch size={18} aria-hidden="true" />
      </a>
    </header>
  );
}
