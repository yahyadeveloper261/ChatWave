import { API_URL } from "./api";
// Register
export const registerUser = async (userDate) => {
  const res = await fetch(`${API_URL}/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify(userDate),
  });
  const data = await res.json();
 if (!res.ok) {
  const error = new Error(data.message || "Registration failed");

  error.errors = data.errors || [];

  throw error;
}
  return data;
};

//login

export const loginUser = async (userData) => {
  const res = await fetch(`${API_URL}/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify(userData),
  });

  const data = await res.json();

  if (!res.ok) {
    const error = new Error(data.message || "Login failed");
    error.errors = data.errors || [];
    throw error;
  }

  localStorage.setItem("token", data.token);
  localStorage.setItem("user", JSON.stringify(data.user));

  return data;
};

//  Refresh Access Token
export const refreshAccessToken = async () => {
  const res = await fetch(`${API_URL}/refresh`, {
    method: "POST",
    credentials: "include",
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.message || "Token refresh failed");
  }

  return data.token;
};


//Logout
export const logoutUser = async () => {
  try {
    const res = await fetch(`${API_URL}/logout`, {
      method: "POST",
      credentials: "include",
    });

    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.message || "Logout failed");
    }

    return data;
  } finally {
    localStorage.removeItem("token");
  }
};