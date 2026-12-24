import { refreshAccessToken } from "./authApi";

import { API_URL } from "./api";

let refreshPromise = null;

export const apiFetch = async (endpoint, options = {}) => {
  let token = localStorage.getItem("token");

  const sendRequest = (token) => {
    const headers = new Headers(options.headers || {});

    if (token) {
      headers.set("Authorization", `Bearer ${token}`);
    } else {
      headers.delete("Authorization");
    }

    return fetch(`${API_URL}${endpoint}`, {
      ...options,
      headers,
      credentials: "include",
    });
  };

  let res = await sendRequest(token);

  if (res.status !== 401) {
    return res;
  }

  if (!refreshPromise) {
    refreshPromise = refreshAccessToken()
      .then((newToken) => {
        localStorage.setItem("token", newToken);
        return newToken;
      })
      .catch((error) => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        throw error;
      })
      .finally(() => {
        refreshPromise = null;
      });
  }

  try {
    const newToken = await refreshPromise;
    res = await sendRequest(newToken);
    return res;
  } catch (error) {
    throw error;
  }
};
