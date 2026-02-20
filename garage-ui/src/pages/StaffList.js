import React, { useEffect, useState } from "react";
import staffService from "../services/staffService";
import MasterGrid from "../components/MasterGrid";
import { RequiredRule, StringLengthRule } from "devextreme-react/data-grid";
import { Item as DxItem } from "devextreme-react/form";

const StaffList = () => {
  const [staff, setStaff] = useState([]);
  const [newStaff, setNewStaff] = useState({
    username: "",
    password: "", // Handled specifically for creation
    role: "",
    contactNumber: ""
  });

  // --- 1. RBAC LOGIC FOR DROPDOWN ---
  const currentUserRole = localStorage.getItem("userRole") || "";
  let allowedRoles = [];

  // Owner can create Managers and below
  if (currentUserRole.includes("Owner")) {
    allowedRoles = ["Manager", "Mechanic", "Driver", "Cleaner", "Security"];
  } 
  // Manager can only create lower-level staff
  else if (currentUserRole.includes("Manager")) {
    allowedRoles = ["Mechanic", "Driver", "Cleaner", "Security"];
  }

  const loadStaff = async () => {
    try {
      const response = await staffService.getAll();
      setStaff(response.data);
    } catch (error) {
      console.error("Error loading staff", error);
    }
  };

  useEffect(() => {
    loadStaff();
  }, []);

  const handleRowUpdating = async (e) => {
    const updatedData = { ...e.oldData, ...e.newData };
    try {
      await staffService.update(updatedData.id, updatedData);
      alert("Staff updated successfully!");
      await loadStaff();
    } catch (error) {
      console.error("Update failed", error);
      e.cancel = true;
    }
  };

  const handleRowRemoving = async (e) => {
    try {
      await staffService.delete(e.data.id);
      await loadStaff();
      alert("Staff removed successfully!");
    } catch (error) {
      console.error("Delete failed", error);
      alert("Failed to delete staff member.");
      e.cancel = true;
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNewStaff({ ...newStaff, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await staffService.create(newStaff);
      await loadStaff();

      setNewStaff({ username: "", password: "", role: "", contactNumber: "" });

      // Close Bootstrap Modal
      const closeButton = document.querySelector("#addStaffModal .btn-close");
      if (closeButton) closeButton.click();

      alert("Staff member added successfully!");
    } catch (error) {
      console.error("Error adding staff:", error);
      alert("Failed to add staff. Check if the username already exists.");
    }
  };

  const columns = [
    { dataField: "username", caption: "Username", children: [<RequiredRule key="req" message="Username is required" />] },
    { dataField: "role", caption: "Designation/Role", children: [<RequiredRule key="req" message="Role is required" />] },
    { dataField: "contactNumber", caption: "Contact Number", children: [
      <RequiredRule key="req" message="Contact is required" />,
      <StringLengthRule key="len" min={10} max={10} message="Must be 10 digits" />
    ]},
    { dataField: "isActive", caption: "Status", dataType: "boolean" }
  ];

  return (
    <div className="container mt-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="fw-bold" style={{ color: "#87193a" }}>Staff Management</h2>
        <button className="btn btn-primary" data-bs-toggle="modal" data-bs-target="#addStaffModal">
          + Add New Staff
        </button>
      </div>

      <MasterGrid
        data={staff}
        columns={columns}
        title="Staff Directory"
        onSave={handleRowUpdating}
        onDelete={handleRowRemoving}
      >
        <DxItem itemType="group" colCount={2} colSpan={2}>
          <DxItem dataField="username" />
          <DxItem dataField="role" editorType="dxSelectBox" editorOptions={{ items: allowedRoles }} />
          <DxItem dataField="contactNumber" />
          <DxItem dataField="isActive" />
        </DxItem>
      </MasterGrid>

      {/* ADD STAFF MODAL */}
      <div className="modal fade" id="addStaffModal" tabIndex="-1" aria-hidden="true">
        <div className="modal-dialog">
          <div className="modal-content">
            <div className="modal-header text-white" style={{ backgroundColor: "#87193a" }}>
              <h5 className="modal-title">Add New Staff</h5>
              <button type="button" className="btn-close btn-close-white" data-bs-dismiss="modal"></button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="mb-3">
                  <label className="form-label">Username</label>
                  <input type="text" name="username" className="form-control" value={newStaff.username} onChange={handleInputChange} required />
                </div>
                
                {/* 2. DYNAMIC ROLE DROPDOWN */}
                <div className="mb-3">
                  <label className="form-label">Role</label>
                  <select name="role" className="form-select" value={newStaff.role} onChange={handleInputChange} required>
                    <option value="">-- Select Role --</option>
                    {allowedRoles.map((role) => (
                      <option key={role} value={role}>{role}</option>
                    ))}
                  </select>
                </div>

                <div className="mb-3">
                  <label className="form-label">Temporary Password</label>
                  <input type="password" name="password" className="form-control" value={newStaff.password} onChange={handleInputChange} required />
                </div>

                <div className="mb-3">
                  <label className="form-label">Contact Number</label>
                  <input type="text" name="contactNumber" className="form-control" value={newStaff.contactNumber} onChange={handleInputChange} required />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" data-bs-dismiss="modal">Cancel</button>
                <button type="submit" className="btn text-white" style={{ backgroundColor: "#87193a" }}>Save Staff</button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StaffList;