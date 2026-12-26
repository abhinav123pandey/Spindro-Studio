export const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";

export async function apiFetch(endpoint, options = {}) {
  const isFormData = options.body instanceof FormData;
  const token = localStorage.getItem("spindro_token");

  const headers = {
    ...(isFormData ? {} : { "Content-Type": "application/json" }),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
    credentials: "include",
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || `Request failed (${response.status})`);
  }

  return data;
}