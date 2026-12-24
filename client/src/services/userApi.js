
import { apiFetch } from "./apiClient";

// Get my profile
export const getMyProfile = async () => {
  const res = await apiFetch("/users/profile");

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.message || "Failed to fetch profile");
  }

  return data;
};

// Update profile name
export const updateMyProfile = async (name) => {
  const res = await apiFetch("/users/profile", {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ name }),
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.message || "Failed to update profile");
  }

  return data;
};

// Upload profile picture
export const uploadProfilePicture = async (file) => {
  const formData = new FormData();

  formData.append("profilePicture", file);

  const res = await apiFetch("/users/profile/picture", {
    method: "PUT",
    body: formData,
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.message || "Failed to upload profile picture");
  }

  return data;
};

// Remove profile picture
export const removeProfilePicture = async () => {
  const res = await apiFetch("/users/profile/picture", {
    method: "DELETE",
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.message || "Failed to remove profile picture");
  }

  return data;
};


export const searchUsers = async (search) => {
  const res = await apiFetch(
    `/users/search?search=${encodeURIComponent(search)}`
  );

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.message || "Failed to search users");
  }

  return data.users || [];
};
