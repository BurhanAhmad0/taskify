// =============================
// Auth Provider
// =============================
import { useEffect, useState } from "react";
import { AuthContext } from "./authContext.js";
import { refreshAccessToken } from "../services/api.js";
import { logout as logoutRequest } from "../services/authService.js";
import {
  clearAccessToken,
  getAccessToken,
  setAccessToken,
  subscribeToAccessToken,
} from "../services/authSession.js";

export const AuthProvider = ({ children }) => {
  const [accessToken, setCurrentAccessToken] = useState(getAccessToken);
  const [isInitializing, setIsInitializing] = useState(
    Boolean(getAccessToken()),
  );

  const authenticate = (token) => {
    setAccessToken(token);
  };

  const logout = async () => {
    try {
      await logoutRequest();
    } finally {
      clearAccessToken();
    }
  };

  useEffect(() => {
    const unsubscribe = subscribeToAccessToken(setCurrentAccessToken);
    let active = true;

    if (getAccessToken()) {
      refreshAccessToken()
        .catch((error) => {
          console.error("Session refresh failed:", error);
        })
        .finally(() => {
          if (active) {
            setIsInitializing(false);
          }
        });
    }

    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  return (
    <AuthContext.Provider
      value={{ accessToken, authenticate, logout, isInitializing }}
    >
      {children}
    </AuthContext.Provider>
  );
};
// Provides authentication state to descendant components.
