/**
 * Centralized Validation Utilities
 */

// Customer Validators
export const validateCustomerName = (name) => {
  if (!name || name.trim() === "") {
    return { valid: false, message: "Name is required" };
  }
  if (!/^[a-zA-Z\s]+$/.test(name.trim())) {
    return { valid: false, message: "Name should only contain letters" };
  }
  return { valid: true, message: "" };
};

export const validateMobile = (mobile) => {
  if (!mobile || mobile.trim() === "") {
    return { valid: false, message: "Mobile number is required" };
  }
  if (!/^[0-9]+$/.test(mobile.trim())) {
    return { valid: false, message: "Only numbers allowed" };
  }
  if (mobile.trim().length !== 10) {
    return { valid: false, message: "Mobile number must be 10 digits" };
  }
  return { valid: true, message: "" };
};

export const validateEmail = (email) => {
  if (!email || email.trim() === "") {
    return { valid: false, message: "Email is required" };
  }
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email.trim())) {
    return { valid: false, message: "Email format is invalid" };
  }
  return { valid: true, message: "" };
};

export const validateCity = (city) => {
  if (!city || city.trim() === "") {
    return { valid: false, message: "City is required" };
  }
  if (!/^[a-zA-Z\s]+$/.test(city.trim())) {
    return { valid: false, message: "City should only contain letters" };
  }
  return { valid: true, message: "" };
};

export const validateAddress = (address) => {
  if (!address || address.trim() === "") {
    return { valid: false, message: "Address is required" };
  }
  if (address.trim().length < 5) {
    return { valid: false, message: "Address must be at least 5 characters" };
  }
  return { valid: true, message: "" };
};

// Vehicle Validators
export const validateMake = (make) => {
  if (!make || make.trim() === "") {
    return { valid: false, message: "Make is required" };
  }
  if (!/^[a-zA-Z0-9\s]+$/.test(make.trim())) {
    return { valid: false, message: "Make should only contain letters and numbers" };
  }
  return { valid: true, message: "" };
};

export const validateModel = (model) => {
  if (!model || model.trim() === "") {
    return { valid: false, message: "Model is required" };
  }
  if (!/^[a-zA-Z0-9\s]+$/.test(model.trim())) {
    return { valid: false, message: "Model should only contain letters and numbers" };
  }
  return { valid: true, message: "" };
};

export const validateYear = (year) => {
  if (!year || year === "") {
    return { valid: false, message: "Year is required" };
  }
  const yearNum = Number(year);
  const currentYear = new Date().getFullYear();
  if (yearNum < 1990 || yearNum > currentYear) {
    return { valid: false, message: `Year must be between 1990 and ${currentYear}` };
  }
  return { valid: true, message: "" };
};

export const validateRegistrationNumber = (regNum) => {
  if (!regNum || regNum.trim() === "") {
    return { valid: false, message: "Registration number is required" };
  }
  if (!/^[A-Z0-9\s\-]+$/.test(regNum.trim())) {
    return { valid: false, message: "Use uppercase letters, numbers, and hyphens only" };
  }
  return { valid: true, message: "" };
};

export const validateChasisNumber = (chasis) => {
  if (!chasis || chasis.trim() === "") {
    return { valid: false, message: "Chassis number is required" };
  }
  if (!/^[A-Za-z0-9\-]+$/.test(chasis.trim())) {
    return { valid: false, message: "Chassis number should only contain letters, numbers, and hyphens" };
  }
  if (chasis.trim().length < 10) {
    return { valid: false, message: "Chassis number must be at least 10 characters" };
  }
  return { valid: true, message: "" };
};

// Service Record Validators
export const validateIssueDescription = (desc) => {
  if (!desc || desc.trim() === "") {
    return { valid: false, message: "Issue description is required" };
  }
  if (desc.trim().length < 5) {
    return { valid: false, message: "Description must be at least 5 characters" };
  }
  return { valid: true, message: "" };
};

export const validateServiceCost = (cost) => {
  if (!cost || cost === "") {
    return { valid: false, message: "Cost is required" };
  }
  const costNum = Number(cost);
  if (costNum < 0) {
    return { valid: false, message: "Cost cannot be negative" };
  }
  if (costNum > 1000000) {
    return { valid: false, message: "Cost seems too high" };
  }
  return { valid: true, message: "" };
};

export const validateVehicleId = (vehicleId) => {
  if (!vehicleId || vehicleId === "") {
    return { valid: false, message: "Vehicle selection is required" };
  }
  return { valid: true, message: "" };
};

export const validateCustomerId = (customerId) => {
  if (!customerId || customerId === "") {
    return { valid: false, message: "Customer selection is required" };
  }
  return { valid: true, message: "" };
};

// Utility function to trim all string values in an object
export const trimObject = (obj) => {
  const trimmed = {};
  for (const key in obj) {
    if (typeof obj[key] === "string") {
      trimmed[key] = obj[key].trim();
    } else {
      trimmed[key] = obj[key];
    }
  }
  return trimmed;
};
