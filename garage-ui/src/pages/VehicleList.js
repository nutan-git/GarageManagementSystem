import React, { useEffect, useState } from "react";
import vehicleService from "../services/vehicleService";
import customerService from "../services/customerService";
import MasterGrid from "../components/MasterGrid"; 
import { RequiredRule, RangeRule, PatternRule, Lookup } from "devextreme-react/data-grid";
import { Item as DxItem } from "devextreme-react/form";
import { validateCustomerId, validateMake, validateModel, validateYear, validateRegistrationNumber, validateChasisNumber } from "../utils/validators";

const VehicleList = () => {
  // 1. STATE DEFINITIONS
  const [vehicles, setVehicles] = useState([]);
  const [customers, setCustomers] = useState([]); 

  const [newVehicle, setNewVehicle] = useState({
    customerId: "",
    make: "",
    model: "",
    year: "",
    registrationNumber: "",
    chasisNumber: ""
  });

  // --- RBAC: Check if user is Management ---
  const userRole = localStorage.getItem("userRole") || "";
  const isManagement = userRole.includes("Owner") || userRole.includes("Manager");
  
  const [validationErrors, setValidationErrors] = useState({});

  // 2. DEFINE LOAD DATA FUNCTION
  const loadData = async () => {
    try {
      const [vehicleData, customerData] = await Promise.all([
        vehicleService.getAll(),
        customerService.getAll()
      ]);
      setVehicles(vehicleData.data);
      setCustomers(customerData.data);
    } catch (error) {
      console.error("Error loading data", error);
    }
  };

  // 3. USE EFFECT
  useEffect(() => {
    loadData();
  }, []);

  // 4. HANDLERS
  const handleRowUpdating = async (e) => {
    const updatedData = { ...e.oldData, ...e.newData };
    try {
      await vehicleService.update(updatedData.id, updatedData);
      alert("Vehicle updated successfully!");
      await loadData();
    } catch (error) {
      console.error("Update failed", error);
      e.cancel = true;
    }
  };

  const handleRowRemoving = async (e) => {
    try {
      const response = await vehicleService.delete(e.data.id);
      console.log("Delete response:", response);
      
      // Refresh data immediately
      await loadData();
      alert("Vehicle deleted successfully!");
    } catch (error) {
      console.error("Delete failed", error);
      alert(`Failed to delete vehicle: ${error.response?.data?.message || error.message}`);
      e.cancel = true;
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNewVehicle({ ...newVehicle, [name]: value });
    // Clear error for this field when user starts typing
    if (validationErrors[name]) {
      setValidationErrors({ ...validationErrors, [name]: "" });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errors = {};

    // Validate all fields
    const customerIdValidation = validateCustomerId(newVehicle.customerId);
    if (!customerIdValidation.valid) errors.customerId = customerIdValidation.message;

    const makeValidation = validateMake(newVehicle.make);
    if (!makeValidation.valid) errors.make = makeValidation.message;

    const modelValidation = validateModel(newVehicle.model);
    if (!modelValidation.valid) errors.model = modelValidation.message;

    const yearValidation = validateYear(newVehicle.year);
    if (!yearValidation.valid) errors.year = yearValidation.message;

    const regValidation = validateRegistrationNumber(newVehicle.registrationNumber);
    if (!regValidation.valid) errors.registrationNumber = regValidation.message;

    const chasisValidation = validateChasisNumber(newVehicle.chasisNumber);
    if (!chasisValidation.valid) errors.chasisNumber = chasisValidation.message;

    if (Object.keys(errors).length > 0) {
      setValidationErrors(errors);
      return;
    }

    try {
      const payload = {
        customerId: Number(newVehicle.customerId), 
        model: `${newVehicle.make.trim()} ${newVehicle.model.trim()}`, 
        registrationNumber: newVehicle.registrationNumber.trim(),
        chasisNumber: newVehicle.chasisNumber.trim(),
        manufacturingYear: Number(newVehicle.year) 
      };

      await vehicleService.create(payload);
      
      setNewVehicle({ customerId: "", make: "", model: "", year: "", registrationNumber: "", chasisNumber: "" });
      setValidationErrors({});
      
      const closeButton = document.querySelector("#addVehicleModal .btn-close");
      if (closeButton) closeButton.click();
      
      await loadData();
      alert("Vehicle added successfully!");

    } catch (error) {
      console.error("Error adding vehicle", error);
      if (error.response && error.response.data) {
          alert(`Server Error: ${JSON.stringify(error.response.data)}`);
      } else {
          alert("Failed to add vehicle. Check console for details.");
      }
    }
  };

  // 5. GRID CONFIGURATION
  const columns = [
    { 
        dataField: "customerId", 
        caption: "Owner",
        children: [
            <Lookup key="lookup" dataSource={customers} valueExpr="id" displayExpr="name" />,
            <RequiredRule key="req" message="Owner is required" />
        ]
    },
    { 
    dataField: "model", 
    caption: "Model",
    children: [<RequiredRule message="Model is required" />]
  },
    { 
    dataField: "manufacturingYear", 
    caption: "Year",
    dataType: "number",
    children: [
      <RequiredRule message="Year is required" />,
      <RangeRule min={1990} max={new Date().getFullYear() + 1} message="Invalid Year" />
    ]
  },
  { 
    dataField: "registrationNumber", 
    caption: "Reg. Number",
    children: [
      <RequiredRule message="Reg Number is required" />,
      // Enforce Uppercase automatically in edit mode if you want, or just validate
      <PatternRule pattern={/^[A-Z0-9\s-]+$/} message="Use uppercase letters, numbers, and hyphens only" />
    ]
  },
    { dataField: "chasisNumber", caption: "Chassis No." }
  ];

  // 6. RENDER
  return (
    <div className="container mt-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="fw-bold" style={{ color: "#87193a" }}>Vehicle Registry</h2>
        <button 
          className="btn btn-primary" 
          data-bs-toggle="modal" 
          data-bs-target="#addVehicleModal"
        >
          + Add New Vehicle
        </button>
      </div>

      <MasterGrid
        data={vehicles}
        columns={columns}
        title="Vehicle Details"
        onSave={handleRowUpdating}
        // --- RBAC: Only management can delete ---
        onDelete={isManagement ? handleRowRemoving : null} 
        allowDeleting={isManagement}
      >
        {/* EDIT FORM LAYOUT */}
        <DxItem itemType="group" colCount={2} colSpan={2}>
            <DxItem dataField="customerId" />
            <DxItem dataField="model" />
            <DxItem dataField="manufacturingYear" />
            <DxItem dataField="registrationNumber" />
            <DxItem dataField="chasisNumber" />
        </DxItem>
      </MasterGrid>

      {/* BOOTSTRAP ADD MODAL (UNCHANGED) */}
      <div className="modal fade" id="addVehicleModal" tabIndex="-1" aria-hidden="true">
        <div className="modal-dialog">
          <div className="modal-content">
            <div className="modal-header text-white" style={{ backgroundColor: "#87193a" }}>
              <h5 className="modal-title">Add New Vehicle</h5>
              <button type="button" className="btn-close btn-close-white" data-bs-dismiss="modal" aria-label="Close"></button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="mb-3">
                  <label className="form-label">Owner (Customer)</label>
                  <select name="customerId" className={`form-select ${validationErrors.customerId ? "is-invalid" : ""}`} value={newVehicle.customerId} onChange={handleInputChange}>
                    <option value="">-- Select Customer --</option>
                    {customers.map(c => (
                      <option key={c.id} value={c.id}>{c.name} ({c.mobile})</option>
                    ))}
                  </select>
                  {validationErrors.customerId && <div className="invalid-feedback d-block">{validationErrors.customerId}</div>}
                </div>
                <div className="row">
                    <div className="col-md-6 mb-3">
                        <label className="form-label">Make (Brand)</label>
                        <input type="text" name="make" className={`form-control ${validationErrors.make ? "is-invalid" : ""}`} value={newVehicle.make} onChange={handleInputChange} />
                        {validationErrors.make && <div className="invalid-feedback d-block">{validationErrors.make}</div>}
                    </div>
                    <div className="col-md-6 mb-3">
                        <label className="form-label">Model</label>
                        <input type="text" name="model" className={`form-control ${validationErrors.model ? "is-invalid" : ""}`} value={newVehicle.model} onChange={handleInputChange} />
                        {validationErrors.model && <div className="invalid-feedback d-block">{validationErrors.model}</div>}
                    </div>
                </div>
                <div className="mb-3">
                    <label className="form-label">Manufacturing Year</label>
                    <input type="number" name="year" className={`form-control ${validationErrors.year ? "is-invalid" : ""}`} value={newVehicle.year} onChange={handleInputChange} />
                    {validationErrors.year && <div className="invalid-feedback d-block">{validationErrors.year}</div>}
                </div>
                <div className="mb-3">
                    <label className="form-label">Registration Number</label>
                    <input type="text" name="registrationNumber" className={`form-control ${validationErrors.registrationNumber ? "is-invalid" : ""}`} value={newVehicle.registrationNumber} onChange={handleInputChange} placeholder="e.g., UP15-AB-1234" />
                    {validationErrors.registrationNumber && <div className="invalid-feedback d-block">{validationErrors.registrationNumber}</div>}
                </div>
                <div className="mb-3">
                    <label className="form-label">Chassis Number</label>
                    <input type="text" name="chasisNumber" className={`form-control ${validationErrors.chasisNumber ? "is-invalid" : ""}`} value={newVehicle.chasisNumber} onChange={handleInputChange} placeholder="e.g., 1HGBH41JXMN109186" />
                    {validationErrors.chasisNumber && <div className="invalid-feedback d-block">{validationErrors.chasisNumber}</div>}
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" data-bs-dismiss="modal">Cancel</button>
                <button type="submit" className="btn text-white" style={{ backgroundColor: "#87193a" }}>Save Vehicle</button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VehicleList;