// =============================
// Use Auth
// =============================
import { useContext } from "react";
import { AuthContext } from "../contexts/authContext.js";

// Reads the nearest authentication context value.
export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider.");
  }

  return context;
};
// Exposes authentication context to consumers.
