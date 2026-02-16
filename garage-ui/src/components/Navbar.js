import React, { useState } from "react";
import { Link } from "react-router-dom";
import "./Navbar.css";

const Navbar = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  const closeMenu = () => {
    setIsMenuOpen(false);
  };

  return (
    <nav className="navbar-custom mb-4">
      <div className="navbar-container">
        <Link className="navbar-brand" to="/" onClick={closeMenu}>
          Garage Management System
        </Link>
        
        <button 
          className="navbar-toggle"
          onClick={toggleMenu}
          aria-label="Toggle navigation menu"
        >
          <span className="hamburger"></span>
          <span className="hamburger"></span>
          <span className="hamburger"></span>
        </button>

        <ul className={`navbar-menu ${isMenuOpen ? "active" : ""}`}>
          <li className="nav-item">
            <Link className="nav-link" to="/customers" onClick={closeMenu}>
              Customers
            </Link>
          </li>
          <li className="nav-item">
            <Link className="nav-link" to="/vehicles" onClick={closeMenu}>
              Vehicles
            </Link>
          </li>
          <li className="nav-item">
            <Link className="nav-link" to="/services" onClick={closeMenu}>
              Service Records
            </Link>
          </li>
        </ul>
      </div>
    </nav>
  );
};

export default Navbar;