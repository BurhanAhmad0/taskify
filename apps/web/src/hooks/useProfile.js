// =============================
// Use Profile
// =============================
import { useEffect, useState } from "react";
import { fetchCurrentUser } from "../services/authService.js";

// Loads the authenticated user's profile.
export const useProfile = () => {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const getUserData = async () => {
      try {
        const response = await fetchCurrentUser();
        setUser(response.data?.data?.user);
      } catch (error) {
        console.error(error);
      }
    };

    getUserData();
  }, []);

  return user;
};
// Loads and manages the current user profile.
