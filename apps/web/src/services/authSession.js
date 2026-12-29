// =============================
// Auth Session
// =============================
const ACCESS_TOKEN_KEY = "accessToken";
let accessToken = localStorage.getItem(ACCESS_TOKEN_KEY);
const listeners = new Set();

const notifyListeners = () => {
  listeners.forEach((listener) => listener(accessToken));
};

export const getAccessToken = () => accessToken;

export const setAccessToken = (token) => {
  accessToken = token;
  localStorage.setItem(ACCESS_TOKEN_KEY, token);
  notifyListeners();
};

export const clearAccessToken = () => {
  accessToken = null;
  localStorage.removeItem(ACCESS_TOKEN_KEY);
  notifyListeners();
};

export const subscribeToAccessToken = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};
// Stores the access token and manages session subscribers.
