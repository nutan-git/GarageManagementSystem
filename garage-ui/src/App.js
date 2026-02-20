import React, { useState } from "react"; 
import { Route, BrowserRouter, Routes, Navigate } from "react-router-dom";
import Navbar from "./components/Navbar";
import CustomerList from "./pages/CustomerList";
import VehicleList from "./pages/VehicleList";
import ServiceRecordList from "./pages/ServiceRecordList";
import Dashboard from "./pages/Dashboard";
import Login from "./pages/Login";
import StaffList from "./pages/StaffList";

function App() {
  // 2. Initialize state from localStorage
  const [token, setToken] = useState(localStorage.getItem("token"));
  
  // 3. Helper function to refresh state when user logs in
  const handleLoginSuccess = () => {
    setToken(localStorage.getItem("token"));
  };

  // 4. Helper function to clear state when user logs out
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("userRole");
    setToken(null);
  };

  const isAuthenticated = !!token;

  return (
    <BrowserRouter>
      {/* Pass the logout handler to Navbar */}
      {isAuthenticated && <Navbar onLogout={handleLogout} />} 
      
      <div className="container">
        <Routes>
          {/* 5. Pass the login handler to the Login page */}
          <Route 
            path="/login" 
            element={!isAuthenticated ? <Login onLogin={handleLoginSuccess} /> : <Navigate to="/" />} 
          />

          {/* Protected Routes */}
          <Route path="/" element={isAuthenticated ? <Dashboard /> : <Navigate to="/login" />} />
          <Route path="/dashboard" element={isAuthenticated ? <Dashboard /> : <Navigate to="/login" />} />
          <Route path="/customers" element={isAuthenticated ? <CustomerList /> : <Navigate to="/login" />} />
          <Route path="/vehicles" element={isAuthenticated ? <VehicleList /> : <Navigate to="/login" />} />
          <Route path="/services" element={isAuthenticated ? <ServiceRecordList /> : <Navigate to="/login" />} />
          <Route path="/staff" element={isAuthenticated ? <StaffList /> : <Navigate to="/login" />} />

          {/* Fallback */}
          <Route path="*" element={<Navigate to={isAuthenticated ? "/" : "/login"} />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}

export default App;