import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api"; 

// 1. Accept the 'onLogin' prop
const Login = ({ onLogin }) => {
  const [credentials, setCredentials] = useState({ username: "", password: "" });
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const response = await api.post("/auth/login", credentials);
      
      // Store the Token
      localStorage.setItem("token", response.data.token);
      localStorage.setItem("userRole", response.data.role); 
      
      // 2. TELL APP.JS WE LOGGED IN
      if (onLogin) {
        onLogin(); 
      }

      // 3. Navigate
      navigate("/");
      
    } catch (err) {
      console.error("Login error:", err);
      setError("Invalid username or password");
    }
  };

  return (
    <div className="container d-flex justify-content-center align-items-center vh-100">
      <div className="card shadow-lg p-4" style={{ width: "400px", borderTop: "5px solid #87193a" }}>
        <h3 className="text-center mb-4" style={{ color: "#87193a" }}>Garage Login</h3>
        {error && <div className="alert alert-danger p-2 small">{error}</div>}
        <form onSubmit={handleLogin}>
          <div className="mb-3">
            <label className="form-label">Username</label>
            <input 
              type="text" 
              className="form-control" 
              onChange={(e) => setCredentials({...credentials, username: e.target.value})} 
              required 
            />
          </div>
          <div className="mb-3">
            <label className="form-label">Password</label>
            <input 
              type="password" 
              className="form-control" 
              onChange={(e) => setCredentials({...credentials, password: e.target.value})} 
              required 
            />
          </div>
          <button type="submit" className="btn w-100 text-white" style={{ backgroundColor: "#87193a" }}>
            Login
          </button>
        </form>
      </div>
    </div>
  );
};

export default Login;