function Navbar({ user, currentPage, onNavigate, onLogout }) {
  return (
    <header className="navbar">
      <div className="navbar-inner">
        <div className="brand">
          <span className="brand-dot" />
          <span>PulseWatch</span>
        </div>

        <nav className="nav-links">
          <button
            type="button"
            className={`btn btn-sm ${
              currentPage === "dashboard" || currentPage === "detail"
                ? "btn-active"
                : ""
            }`}
            onClick={() => onNavigate("dashboard")}
          >
            Dashboard
          </button>
          <button
            type="button"
            className={`btn btn-sm ${
              currentPage === "incidents" ? "btn-active" : ""
            }`}
            onClick={() => onNavigate("incidents")}
          >
            Incidents
          </button>
        </nav>

        <div className="nav-right">
          <span className="user-label">{user?.name}</span>
          <button type="button" className="btn btn-sm" onClick={onLogout}>
            Logout
          </button>
        </div>
      </div>
    </header>
  );
}

export default Navbar;
