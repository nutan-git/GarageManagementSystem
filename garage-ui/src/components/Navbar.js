import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./Navbar.css";

const Navbar = ({ onLogout }) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const navigate = useNavigate();

  // Retrieve the role we stored in localStorage during login
  const userRole = localStorage.getItem("userRole");

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  const closeMenu = () => {
    setIsMenuOpen(false);
  };

  const handleLogout = () => {
    // 1. CLEANUP: Call the parent function to clear App state
    if (onLogout) {
      onLogout();
    } else {
      // Fallback just in case
      localStorage.removeItem("token");
      localStorage.removeItem("userRole");
    }
    
    closeMenu();
    navigate("/login");
  };

  return (
    <nav className="navbar-custom mb-4">
      <div className="navbar-container">
        <Link className="navbar-brand me-5" to="/" onClick={closeMenu}>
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
            <Link className="nav-link" to="/dashboard" onClick={closeMenu}>
              Dashboard
            </Link>
          </li>

          <li className="nav-item">
                <Link className="nav-link" to="/customers" onClick={closeMenu}>
                  Customers
                </Link>
          </li>

          {/* 2. RBAC: Only show Staff Management to Managers or Owners */}
          {(userRole?.includes("Manager") || userRole?.includes("Owner")) && (
            <>                            
              {/* 3. NEW STAFF LINK */}
              <li className="nav-item">
                <Link className="nav-link" to="/staff" onClick={closeMenu}>
                  Staff
                </Link>
              </li>
            </>
          )}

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

          {/* Logout Section */}
          <li className="nav-item ms-lg-3">
            <button 
              className="btn btn-outline-light btn-sm fw-bold" 
              onClick={handleLogout}
              style={{ padding: '5px 15px' }}
            >
              Logout
            </button>
          </li>
        </ul>
      </div>
    </nav>
  );
};

export default Navbar;