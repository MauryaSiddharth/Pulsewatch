import { Link, NavLink } from "react-router-dom";

function Navbar({ user, onLogout }) {
  const initials = (user?.name || "U")
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to="/dashboard" className="brand">
          <span className="brand-dot" />
          <span>PulseWatch</span>
        </Link>

        <nav className="nav-links" aria-label="Main navigation">
          <NavLink
            to="/dashboard"
            className={({ isActive }) =>
              `nav-item ${isActive ? "nav-item-active" : ""}`
            }
          >
            Dashboard
          </NavLink>
          <NavLink
            to="/incidents"
            className={({ isActive }) =>
              `nav-item ${isActive ? "nav-item-active" : ""}`
            }
          >
            Incidents
          </NavLink>
        </nav>

        <div className="nav-right">
          <div className="user-chip" title={user?.email}>
            <span className="user-avatar">{initials}</span>
            <span className="user-label">{user?.name}</span>
          </div>
          <button type="button" className="btn btn-sm" onClick={onLogout}>
            Logout
          </button>
        </div>
      </div>
    </header>
  );
}

export default Navbar;
