import axios from "axios";

export const api = axios.create({
  baseURL: "http://localhost:3000",
});

api.interceptors.request.use((config) => {
  if (typeof window === "undefined") {
    return config;
  }

  const token = localStorage.getItem("auth_token");

  if (token && !config.headers?.Authorization) {
    config.headers.set("Authorization", `Bearer ${token}`);
  }

  return config;
});
