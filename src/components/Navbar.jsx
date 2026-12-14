import React, { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => setMenuOpen(false);

  return (
    <nav className="navbar navbar-expand-lg navbar-dark uc-navbar sticky-top shadow-sm">
      <div className="container">
        <Link
          to="/"
          className="navbar-brand d-flex align-items-center gap-2 text-decoration-none"
          onClick={closeMenu}
        >
          <span className="uc-brand-badge" aria-hidden="true">
            UC
          </span>
          <div className="d-flex flex-column lh-sm">
            <span className="fw-bold fs-6 text-white">UC Eventos Académicos</span>
            <small className="text-white-50" style={{ fontSize: '0.72rem' }}>
              Universidad Continental
            </small>
          </div>
        </Link>

        <button
          className="navbar-toggler border-0"
          type="button"
          aria-controls="ucMainNavbar"
          aria-expanded={menuOpen}
          aria-label="Alternar menú de navegación"
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          <span className="navbar-toggler-icon" />
        </button>

        <div className={`collapse navbar-collapse ${menuOpen ? 'show' : ''}`} id="ucMainNavbar">
          <ul className="navbar-nav ms-lg-4 me-auto mb-2 mb-lg-0 gap-1">
            <li className="nav-item">
              <NavLink
                to="/"
                end
                className={({ isActive }) => `nav-link uc-nav-link ${isActive ? 'active' : ''}`}
                onClick={closeMenu}
              >
                <i className="bi bi-calendar-event me-2" aria-hidden="true" />
                Eventos
              </NavLink>
            </li>
            <li className="nav-item">
              <NavLink
                to="/participants"
                className={({ isActive }) => `nav-link uc-nav-link ${isActive ? 'active' : ''}`}
                onClick={closeMenu}
              >
                <i className="bi bi-people me-2" aria-hidden="true" />
                Participantes
              </NavLink>
            </li>
          </ul>

          <div className="d-flex align-items-center gap-2">
            <span className="badge rounded-pill bg-white bg-opacity-10 text-white fw-normal px-3 py-2">
              <i className="bi bi-mortarboard me-1" aria-hidden="true" />
              Gestión Académica
            </span>
          </div>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
