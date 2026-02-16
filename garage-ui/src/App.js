import React from "react";
import { Route, BrowserRouter, Routes } from "react-router-dom";
import Navbar from "./components/Navbar";
import CustomerList from "./pages/CustomerList";
import VehicleList from "./pages/VehicleList";
import ServiceRecordList from "./pages/ServiceRecordList";
import Dashboard from "./pages/Dashboard";

function App() {
  return (
    <BrowserRouter>
      <Navbar />
      <div className="container">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/customers" element={<CustomerList />} />
          <Route path="/vehicles" element={<VehicleList />} />
          <Route path="/services" element={<ServiceRecordList />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}

export default App;
