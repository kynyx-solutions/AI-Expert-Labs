import { FORM_TYPES } from "../constants/index.js";

export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const validateSubmission = (req, res, next) => {
  const { formType, name, email } = req.body || {};

  const errors = [];

  if (!formType || !FORM_TYPES.includes(formType)) {
    errors.push(`formType must be one of: ${FORM_TYPES.join(", ")}`);
  }
  if (formType !== "newsletter" && (!name || !String(name).trim())) {
    errors.push("name is required");
  }
  if (!email || !EMAIL_REGEX.test(String(email).trim())) {
    errors.push("a valid email is required");
  }
  // Leads from the Xpert chat also need a phone number to call or WhatsApp.
  const digits = String(req.body?.phone || "").replace(/\D/g, "");
  if (req.body?.source === "xpert-assistant" && (digits.length < 10 || digits.length > 13)) {
    errors.push("a valid phone number is required");
  }

  if (errors.length) {
    return res.status(400).json({ success: false, message: errors.join("; ") });
  }

  next();
};

export default validateSubmission;
