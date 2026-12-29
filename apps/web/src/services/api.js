// =============================
// Api
// =============================
import axios from "axios";
import {
  clearAccessToken,
  getAccessToken,
  setAccessToken,
} from "./authSession.js";

const baseUri = import.meta.env.VITE_BASE_URI?.replace(/\/+$/, "");

if (!baseUri) {
  throw new Error("VITE_BASE_URI must be configured.");
}

const apiBaseUrl = baseUri.endsWith("/api/v1") ? baseUri : `${baseUri}/api/v1`;

const api = axios.create({
  baseURL: apiBaseUrl,
  withCredentials: true,
});

const refreshApi = axios.create({
  baseURL: apiBaseUrl,
  withCredentials: true,
});

let refreshPromise;

export const refreshAccessToken = () => {
  if (!refreshPromise) {
    refreshPromise = refreshApi
      .post("/auth/refresh")
      .then((response) => {
        const accessToken = response.data?.data?.accessToken;

        if (!accessToken) {
          throw new Error("Refresh response did not include an access token.");
        }

        setAccessToken(accessToken);
        return accessToken;
      })
      .catch((error) => {
        clearAccessToken();
        throw error;
      })
      .finally(() => {
        refreshPromise = null;
      });
  }

  return refreshPromise;
};

api.interceptors.request.use((config) => {
  const accessToken = getAccessToken();

  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`;
  }

  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const request = error.config;
    const isPublicAuthRequest = [
      "/auth/login",
      "/auth/register",
      "/auth/refresh",
    ].some((path) => request?.url?.includes(path));

    if (
      error.response?.status !== 401 ||
      !request ||
      request._retry ||
      isPublicAuthRequest ||
      !getAccessToken()
    ) {
      return Promise.reject(error);
    }

    request._retry = true;
    const accessToken = await refreshAccessToken();
    request.headers.Authorization = `Bearer ${accessToken}`;

    return api(request);
  },
);

export default api;
// Configures HTTP clients and access-token refresh behavior.
