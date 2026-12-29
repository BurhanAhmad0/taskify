// =============================
// Auth Service
// =============================
import api from "./api.js";

// Sends login credentials and starts an authenticated session.
export const login = (credentials) => api.post("/auth/login", credentials);

// Registers a new user account.
export const register = (user) => api.post("/auth/register", user);

// Ends the current server session.
export const logout = () => api.post("/auth/logout");

// Retrieves the currently authenticated user.
export const fetchCurrentUser = () => api.get("/auth/me");
// Provides authentication API request helpers.
