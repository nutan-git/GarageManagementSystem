import React, { useEffect, useState } from "react";
import serviceRecordService from "../services/serviceRecordService";
import vehicleService from "../services/vehicleService";
import MasterGrid from "../components/MasterGrid";
import { useLocation } from "react-router-dom";
import { RequiredRule, Lookup, RangeRule } from "devextreme-react/data-grid";
import { Item as DxItem } from "devextreme-react/form";
import { validateVehicleId, validateIssueDescription, validateServiceCost } from "../utils/validators";

const ServiceRecordList = () => {
  const location = useLocation(); // <--- 1. Get the navigation state
  const [serviceRecords, setServiceRecords] = useState([]);
  const [vehicles, setVehicles] = useState([]);

  // State for the "Add New Service" form
  const [newService, setNewService] = useState({
    vehicleId: "",
    issueDescription: "",
    serviceCost: "",
    status: "Pending",
    dateOfService: new Date().toISOString().split("T")[0],
  });

  // --- RBAC: Check if user is Management ---
  const userRole = localStorage.getItem("userRole") || "";
  const isManagement = userRole.includes("Owner") || userRole.includes("Manager");
  
  const [validationErrors, setValidationErrors] = useState({});

  useEffect(() => {
    if (location.state && location.state.openAdd) {
      setTimeout(() => {
        const addButton = document.querySelector(
          '[data-bs-target="#addServiceModal"]',
        );
        if (addButton) {
          addButton.click();
        }

        window.history.replaceState({}, document.title);
      }, 100);
    }
  }, [location]);

  // --- 1. LOAD DATA ---
  const loadData = async () => {
    try {
      const [recordData, vehicleData] = await Promise.all([
        serviceRecordService.getAll(),
        vehicleService.getAll(),
      ]);
      setServiceRecords(recordData.data);
      setVehicles(vehicleData.data);
    } catch (error) {
      console.error("Error loading data", error);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // --- 2. HANDLERS (Update & Delete) ---
  const handleSave = async (e) => {
    const updatedData = { ...e.oldData, ...e.newData };

    // Ensure cost is a number if changed
    if (updatedData.serviceCost)
      updatedData.serviceCost = Number(updatedData.serviceCost);

    try {
      await serviceRecordService.update(updatedData.id, updatedData);
      alert("Service Record updated!");
      await loadData();
    } catch (error) {
      console.error("Update failed", error);
      e.cancel = true;
    }
  };

  const handleDelete = async (e) => {
    try {
      const response = await serviceRecordService.delete(e.data.id);
      console.log("Delete response:", response);
      
      // Refresh data immediately
      await loadData();
      alert("Service Record deleted successfully!");
    } catch (error) {
      console.error("Delete failed", error);
      alert(`Failed to delete service record: ${error.response?.data?.message || error.message}`);
      e.cancel = true;
    }
  };

  // --- 3. ADD FORM HANDLERS ---
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNewService({ ...newService, [name]: value });
    // Clear error for this field when user starts typing
    if (validationErrors[name]) {
      setValidationErrors({ ...validationErrors, [name]: "" });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errors = {};

    // Validate all fields
    const vehicleIdValidation = validateVehicleId(newService.vehicleId);
    if (!vehicleIdValidation.valid) errors.vehicleId = vehicleIdValidation.message;

    const descriptionValidation = validateIssueDescription(newService.issueDescription);
    if (!descriptionValidation.valid) errors.issueDescription = descriptionValidation.message;

    const costValidation = validateServiceCost(newService.serviceCost);
    if (!costValidation.valid) errors.serviceCost = costValidation.message;

    if (Object.keys(errors).length > 0) {
      setValidationErrors(errors);
      return;
    }

    try {
      const payload = {
        ...newService,
        vehicleId: Number(newService.vehicleId),
        serviceCost: Number(newService.serviceCost),
        issueDescription: newService.issueDescription.trim(),
        dateOfService: new Date(newService.dateOfService).toISOString(), // Send valid ISO Date
      };

      await serviceRecordService.create(payload);

      // Reset Form
      setNewService({
        vehicleId: "",
        issueDescription: "",
        serviceCost: "",
        status: "Pending",
        dateOfService: new Date().toISOString().split("T")[0],
      });
      setValidationErrors({});

      // Close Modal
      const closeButton = document.querySelector("#addServiceModal .btn-close");
      if (closeButton) closeButton.click();

      await loadData();
      alert("Job Card created successfully!");
    } catch (error) {
      console.error("Error creating job card", error);
      alert("Failed to create. Ensure a Vehicle is selected.");
    }
  };

  // --- 4. GRID COLUMNS CONFIGURATION ---
  const columns = [
    {
      dataField: "vehicleId",
      caption: "Vehicle",
      minWidth: 250,
      children: [
        <Lookup
          key="lookup"
          dataSource={vehicles}
          valueExpr="id"
          // Smart Display: "BMW X5 (UP15 AB 1234)"
          displayExpr={(item) =>
            item ? `${item.model} (${item.registrationNumber})` : ""
          }
        />,
        <RequiredRule key="req" message="Vehicle is required" />,
      ],
    },
    {
      dataField: "issueDescription",
      caption: "Issue / Task",
      children: [<RequiredRule key="req" message="Description is required" />],
    },
    {
      dataField: "status",
      caption: "Status",
      children: [
        <Lookup
          key="statusLookup"
          dataSource={[
            "Pending",
            "In Progress",
            "Completed",
            "Delivered",
            "Cancelled",
          ]}
        />,
      ],
    },
    {
      dataField: "serviceCost",
      caption: "Cost (₹)",
      dataType: "number",
      format: "currency",
      children: [
        <RequiredRule message="Cost is required" />,
        <RangeRule min={0} message="Cost cannot be negative" />,
      ],
    },
    {
      dataField: "dateOfService",
      caption: "Date",
      dataType: "date",
    },
  ];

  return (
    <div className="container mt-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="fw-bold" style={{ color: "#87193a" }}>
          Service Records
        </h2>
        <button
          className="btn btn-primary"
          data-bs-toggle="modal"
          data-bs-target="#addServiceModal"
        >
          + Open New Job Card
        </button>
      </div>

      <MasterGrid
        data={serviceRecords}
        columns={columns}
        title="Job Card Details"
        onSave={handleSave}
        // --- RBAC: Only management can delete ---
        onDelete={isManagement ? handleDelete : null} 
        allowDeleting={isManagement}
      >
        {/* EDIT FORM LAYOUT (Inside Grid) */}
        <DxItem itemType="group" colCount={2} colSpan={2}>
          <DxItem dataField="vehicleId" colSpan={2} />
          <DxItem
            dataField="issueDescription"
            colSpan={2}
            editorType="dxTextArea"
            editorOptions={{ height: 80 }}
          />
          <DxItem
            dataField="status"
            editorType="dxSelectBox"
            editorOptions={{
              items: ["Pending", "In Progress", "Completed", "Delivered"],
            }}
          />
          <DxItem dataField="serviceCost" />
          <DxItem dataField="dateOfService" />
        </DxItem>
      </MasterGrid>

      {/* --- BOOTSTRAP ADD MODAL --- */}
      <div
        className="modal fade"
        id="addServiceModal"
        tabIndex="-1"
        aria-hidden="true"
      >
        <div className="modal-dialog">
          <div className="modal-content">
            <div
              className="modal-header text-white"
              style={{ backgroundColor: "#87193a" }}
            >
              <h5 className="modal-title">Open New Job Card</h5>
              <button
                type="button"
                className="btn-close btn-close-white"
                data-bs-dismiss="modal"
                aria-label="Close"
              ></button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                {/* Vehicle Selection */}
                <div className="mb-3">
                  <label className="form-label">Select Vehicle</label>
                  <select
                    name="vehicleId"
                    className={`form-select ${validationErrors.vehicleId ? "is-invalid" : ""}`}
                    value={newService.vehicleId}
                    onChange={handleInputChange}
                  >
                    <option value="">-- Choose Vehicle --</option>
                    {vehicles.map((v) => (
                      <option key={v.id} value={v.id}>
                        {v.model} - {v.registrationNumber}
                      </option>
                    ))}
                  </select>
                  {validationErrors.vehicleId && <div className="invalid-feedback d-block">{validationErrors.vehicleId}</div>}
                </div>

                <div className="mb-3">
                  <label className="form-label">Issue Description</label>
                  <textarea
                    name="issueDescription"
                    className={`form-control ${validationErrors.issueDescription ? "is-invalid" : ""}`}
                    rows="3"
                    value={newService.issueDescription}
                    onChange={handleInputChange}
                    placeholder="Describe the issue or task (min 5 characters)"
                  ></textarea>
                  {validationErrors.issueDescription && <div className="invalid-feedback d-block">{validationErrors.issueDescription}</div>}
                </div>

                <div className="row">
                  <div className="col-md-6 mb-3">
                    <label className="form-label">Estimated Cost</label>
                    <input
                      type="number"
                      name="serviceCost"
                      className={`form-control ${validationErrors.serviceCost ? "is-invalid" : ""}`}
                      value={newService.serviceCost}
                      onChange={handleInputChange}
                      placeholder="Enter cost amount"
                    />
                    {validationErrors.serviceCost && <div className="invalid-feedback d-block">{validationErrors.serviceCost}</div>}
                  </div>
                  <div className="col-md-6 mb-3">
                    <label className="form-label">Status</label>
                    <select
                      name="status"
                      className="form-select"
                      value={newService.status}
                      onChange={handleInputChange}
                    >
                      <option value="Pending">Pending</option>
                      <option value="In Progress">In Progress</option>
                      <option value="Completed">Completed</option>
                      <option value="Delivered">Delivered</option>
                    </select>
                  </div>
                </div>

                <div className="mb-3">
                  <label className="form-label">Date</label>
                  <input
                    type="date"
                    name="dateOfService"
                    className="form-control"
                    value={newService.dateOfService}
                    onChange={handleInputChange}
                    required
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-secondary"
                  data-bs-dismiss="modal"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn text-white"
                  style={{ backgroundColor: "#87193a" }}
                >
                  Save Job Card
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ServiceRecordList;
