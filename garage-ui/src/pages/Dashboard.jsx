import React, { useEffect, useState } from "react";
import dashboardService from "../services/dashboardService";
import { Link } from "react-router-dom";

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalCustomers: 0,
    totalVehicles: 0,
    activeJobs: 0,
    totalRevenue: 0,
  });

  // Fetch the role to determine what cards to show
  const userRole = localStorage.getItem("userRole") || "";
  const isManagement = userRole.includes("Owner") || userRole.includes("Manager");

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      const response = await dashboardService.getStats();
      setStats(response.data);
    } catch (error) {
      console.error("Error loading dashboard stats", error);
    }
  };

  return (
    <div className="container mt-4">
      <h2 className="fw-bold mb-4" style={{ color: "#87193a" }}>
        Garage Dashboard
      </h2>

      <div className="row">
        {/* Card 1: Active Jobs (Most Important - Visible to All) */}
        <div className="col-md-3 mb-4">
          <div className="card text-white bg-danger shadow h-100">
            <div className="card-body">
              <h5 className="card-title">Active Jobs</h5>
              <p className="card-text display-4 fw-bold">{stats.activeJobs}</p>
              <p className="small">Cars currently being worked on</p>
            </div>
            <div className="card-footer d-flex justify-content-between align-items-center">
              <Link
                to="/services"
                className="text-white text-decoration-none stretched-link"
              >
                View Details
              </Link>
              <i className="bi bi-arrow-right"></i>
            </div>
          </div>
        </div>

        {/* Card 2: Total Revenue (Management Only) */}
        {isManagement && (
          <div className="col-md-3 mb-4">
            <div className="card text-white bg-success shadow h-100">
              <div className="card-body">
                <h5 className="card-title">Total Revenue</h5>
                <p className="card-text display-4 fw-bold">
                  ₹{stats.totalRevenue.toLocaleString()}
                </p>
                <p className="small">Total earnings from services</p>
              </div>
            </div>
          </div>
        )}

        {/* Card 3: Total Vehicles (Visible to All) */}
        <div className="col-md-3 mb-4">
          <div className="card text-dark bg-light shadow h-100 border-start border-primary border-5">
            <div className="card-body">
              <h5 className="card-title text-primary">Total Vehicles</h5>
              <p className="card-text display-4 fw-bold">
                {stats.totalVehicles}
              </p>
              <p className="small text-muted">Registered in system</p>
            </div>
          </div>
        </div>

        {/* Card 4: Total Customers (Management Only) */}
        {isManagement && (
          <div className="col-md-3 mb-4">
            <div className="card text-dark bg-light shadow h-100 border-start border-info border-5">
              <div className="card-body">
                <h5 className="card-title text-info">Total Customers</h5>
                <p className="card-text display-4 fw-bold">
                  {stats.totalCustomers}
                </p>
                <p className="small text-muted">Happy clients</p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Quick Actions Section */}
      <div className="row mt-4">
        <div className="col-12">
          <div className="card shadow-sm">
            <div className="card-header bg-white fw-bold">Quick Actions</div>
            <div className="card-body">
              <Link to="/services" state={{ openAdd: false }} className="btn btn-primary me-2"> + Open New Job Card </Link>
              
              {/* Add Customer Button (Management Only) */}
              {isManagement && (
                <Link to="/customers" className="btn btn-outline-secondary me-2"> Add Customer </Link>
              )}
              
              <Link to="/vehicles" className="btn btn-outline-secondary"> Register Vehicle </Link>              
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;