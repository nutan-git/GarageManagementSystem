import React, { useEffect, useState } from "react";
import customerService from "../services/customerService";
import MasterGrid from "../components/MasterGrid";
import { RequiredRule, EmailRule, PatternRule, StringLengthRule } from "devextreme-react/data-grid";
import { Item as DxItem } from "devextreme-react/form";
import { validateCustomerName, validateMobile, validateEmail, validateCity, validateAddress, trimObject } from "../utils/validators";

const CustomerList = () => {
  const [customers, setCustomers] = useState([]);
  const [newCustomer, setNewCustomer] = useState({
    name: "",
    mobile: "",
    email: "",
    city: "",
    address: "",
  });
  const [validationErrors, setValidationErrors] = useState({});

  const loadCustomers = async () => {
    try {
      const response = await customerService.getAll();
      setCustomers(response.data);
    } catch (error) {
      console.error("Error loading customers", error);
    }
  };

  useEffect(() => {
    loadCustomers();
  }, []);

  const handleRowUpdating = async (e) => {
    const updatedData = { ...e.oldData, ...e.newData };
    try {
      await customerService.update(updatedData.id, updatedData);
      alert("Customer updated successfully!");
      await loadCustomers();
    } catch (error) {
      console.error("Update failed", error);
      e.cancel = true;
    }
  };

  const handleRowRemoving = async (e) => {
    try {
      const response = await customerService.delete(e.data.id);
      console.log("Delete response:", response);
      
      // Refresh data immediately
      await loadCustomers();
      alert("Customer deleted successfully!");
    } catch (error) {
      console.error("Delete failed", error);
      alert(`Failed to delete customer: ${error.response?.data?.message || error.message}`);
      e.cancel = true;
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNewCustomer({ ...newCustomer, [name]: value });
    // Clear error for this field when user starts typing
    if (validationErrors[name]) {
      setValidationErrors({ ...validationErrors, [name]: "" });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errors = {};

    // Validate all fields
    const nameValidation = validateCustomerName(newCustomer.name);
    if (!nameValidation.valid) errors.name = nameValidation.message;

    const mobileValidation = validateMobile(newCustomer.mobile);
    if (!mobileValidation.valid) errors.mobile = mobileValidation.message;

    const emailValidation = validateEmail(newCustomer.email);
    if (!emailValidation.valid) errors.email = emailValidation.message;

    const cityValidation = validateCity(newCustomer.city);
    if (!cityValidation.valid) errors.city = cityValidation.message;

    const addressValidation = validateAddress(newCustomer.address);
    if (!addressValidation.valid) errors.address = addressValidation.message;

    if (Object.keys(errors).length > 0) {
      setValidationErrors(errors);
      return;
    }

    try {
      const trimmedData = trimObject(newCustomer);
      await customerService.create(trimmedData);
      await loadCustomers();

      setNewCustomer({
        name: "",
        mobile: "",
        email: "",
        city: "",
        address: "",
      });
      setValidationErrors({});

      const closeButton = document.querySelector("#addCustomerModal .btn-close");
      
      if (closeButton) {
        closeButton.click();
      } else {
        const modalElement = document.getElementById("addCustomerModal");
        const modalInstance = window.bootstrap?.Modal?.getInstance(modalElement);
        modalInstance?.hide();
      }

      alert("Customer added successfully!");
    } catch (error) {
      console.error("Error adding customer:", error);
      alert("Failed to add customer. Another customer with same details might already exist.");
    }
  };

  // GRID COLUMNS
  const columns = [
    { 
      dataField: "name", 
      caption: "Customer Name", 
      children: [
        <RequiredRule key="req" message="Name is required" />,
        <PatternRule key="pattern" pattern={/^[a-zA-Z\s]+$/} message="Names should only contain letters" />
      ] 
    },
    { 
      dataField: "mobile", 
      caption: "Mobile Number", 
      children: [
        <RequiredRule key="req" message="Mobile number is required" />,
        <PatternRule key="pattern" pattern={/^[0-9]+$/} message="Only numbers allowed" />,
        <StringLengthRule key="len" min={10} max={10} message="Mobile number must be 10 digits" />
      ] 
    },
    {
      dataField: "email",
      caption: "Email Address",
      children: [
        <RequiredRule key="req" message="Email is required" />,
        <EmailRule key="email" message="Email format is invalid" />,
      ],
    },
    {
      dataField: "city",
      caption: "City",
      children: [<RequiredRule key="req" message="City is required" />],
    },
    {
      dataField: "address",
      caption: "Address",
      children: [<RequiredRule key="req" message="Address is required" />],
    },
  ];

  return (
    <div className="container mt-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="fw-bold" style={{ color: "#87193a" }}>
          Customer Management
        </h2>
        <button
          className="btn btn-primary"
          data-bs-toggle="modal"
          data-bs-target="#addCustomerModal"
        >
          + Add New Customer
        </button>
      </div>

      <MasterGrid
        data={customers}
        columns={columns}
        title="Customer Details"
        onSave={handleRowUpdating}
        onDelete={handleRowRemoving}
        className="customer-grid"
      >
        {/* EDIT FORM LAYOUT */}
        <DxItem itemType="group" colCount={2} colSpan={2}>
          <DxItem dataField="name" />
          <DxItem dataField="mobile" />
          <DxItem dataField="email" />
          <DxItem dataField="city" />
          <DxItem
            dataField="address"
            colSpan={2}
            editorType="dxTextArea"
            editorOptions={{ height: 70 }}
          />
        </DxItem>
      </MasterGrid>

      {/* ADD CUSTOMER MODAL */}
      <div
        className="modal fade"
        id="addCustomerModal"
        tabIndex="-1"
        aria-hidden="true"
      >
        <div className="modal-dialog">
          <div className="modal-content">
            <div
              className="modal-header text-white"
              style={{ backgroundColor: "#87193a" }}
            >
              <h5 className="modal-title">Add New Customer</h5>
              <button
                type="button"
                className="btn-close btn-close-white"
                data-bs-dismiss="modal"
                aria-label="Close"
              ></button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="mb-3">
                  <label className="form-label">Full Name</label>
                  <input
                    type="text"
                    name="name"
                    className={`form-control ${validationErrors.name ? "is-invalid" : ""}`}
                    value={newCustomer.name}
                    onChange={handleInputChange}
                  />
                  {validationErrors.name && <div className="invalid-feedback d-block">{validationErrors.name}</div>}
                </div>
                <div className="mb-3">
                  <label className="form-label">Mobile Number</label>
                  <input
                    type="text"
                    name="mobile"
                    className={`form-control ${validationErrors.mobile ? "is-invalid" : ""}`}
                    value={newCustomer.mobile}
                    onChange={handleInputChange}
                    placeholder="10 digit number"
                  />
                  {validationErrors.mobile && <div className="invalid-feedback d-block">{validationErrors.mobile}</div>}
                </div>
                <div className="mb-3">
                  <label className="form-label">Email Address</label>
                  <input
                    type="email"
                    name="email"
                    className={`form-control ${validationErrors.email ? "is-invalid" : ""}`}
                    value={newCustomer.email}
                    onChange={handleInputChange}
                  />
                  {validationErrors.email && <div className="invalid-feedback d-block">{validationErrors.email}</div>}
                </div>
                <div className="mb-3">
                  <label className="form-label">City</label>
                  <input
                    type="text"
                    name="city"
                    className={`form-control ${validationErrors.city ? "is-invalid" : ""}`}
                    value={newCustomer.city}
                    onChange={handleInputChange}
                  />
                  {validationErrors.city && <div className="invalid-feedback d-block">{validationErrors.city}</div>}
                </div>
                <div className="mb-3">
                  <label className="form-label">Address</label>
                  <textarea
                    name="address"
                    className={`form-control ${validationErrors.address ? "is-invalid" : ""}`}
                    value={newCustomer.address}
                    onChange={handleInputChange}
                  ></textarea>
                  {validationErrors.address && <div className="invalid-feedback d-block">{validationErrors.address}</div>}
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
                  Save Customer
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CustomerList;