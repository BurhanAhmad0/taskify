// =============================
// Auth Validation
// =============================
// Reports fields outside the allowed authentication payload.
const validateAllowedFields = (body, allowedFields) => {
  const unsupportedFields = Object.keys(body).filter(
    (field) => !allowedFields.has(field),
  );
  return unsupportedFields.length > 0
    ? {
        fields: `Unsupported authentication fields: ${unsupportedFields.join(", ")}.`,
      }
    : {};
};

export const validateCreateUser = (body) => {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { body: "Request body must be an object." };
  }

  const errors = validateAllowedFields(
    body,
    new Set(["firstName", "lastName", "email", "password"]),
  );
  const { firstName, lastName, email, password } = body;

  // First Name Validation
  if (typeof firstName !== "string" || firstName.trim().length < 2) {
    errors.firstName = "First name must be at least 2 characters.";
  } else if (firstName.trim().length > 50) {
    errors.firstName = "First name cannot exceed 50 characters.";
  }

  // Last Name Validation
  if (typeof lastName !== "string" || lastName.trim().length < 2) {
    errors.lastName = "Last name must be at least 2 characters.";
  } else if (lastName.trim().length > 50) {
    errors.lastName = "Last name cannot exceed 50 characters.";
  }

  // Email Validation
  if (typeof email !== "string" || !email.trim()) {
    errors.email = "Email is required.";
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
    errors.email = "Please enter a valid email address.";
  } else if (email.trim().length > 100) {
    errors.email = "Email cannot exceed 100 characters.";
  }

  // Password Validation
  if (typeof password !== "string" || !password) {
    errors.password = "Password is required.";
  } else if (password.length < 8) {
    errors.password = "Password must be at least 8 characters.";
  } else if (password.length > 128) {
    errors.password = "Password cannot exceed 128 characters.";
  }

  return errors;
};

// Validates the credentials required to log in.
export const validateLoginUser = (body) => {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { body: "Request body must be an object." };
  }

  const errors = validateAllowedFields(body, new Set(["email", "password"]));
  const { email, password } = body;

  // Email Validation
  if (typeof email !== "string" || !email.trim()) {
    errors.email = "Email is required.";
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
    errors.email = "Please enter a valid email address.";
  } else if (email.trim().length > 100) {
    errors.email = "Email cannot exceed 100 characters.";
  }

  // Password Validation
  if (typeof password !== "string" || !password) {
    errors.password = "Password is required.";
  } else if (password.length < 8) {
    errors.password = "Password must be at least 8 characters.";
  } else if (password.length > 128) {
    errors.password = "Password cannot exceed 128 characters.";
  }

  return errors;
};
// Validates authentication request payloads.
