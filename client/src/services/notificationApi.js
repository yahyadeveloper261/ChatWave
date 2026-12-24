
import { apiFetch } from "./apiClient";

// Get all notifications
export const getNotifications = async () => {
  const res = await apiFetch("/notifications");

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.message || "Failed to fetch notifications");
  }

  return data;
};

// Mark single notification as read
export const markNotificationAsRead = async (notificationId) => {
  const res = await apiFetch(`/notifications/${notificationId}/read`, {
    method: "PATCH",
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.message || "Failed to mark notification as read");
  }

  return data;
};

// Mark all notifications as read
export const markAllNotificationsAsRead = async () => {
  const res = await apiFetch("/notifications/read-all", {
    method: "PATCH",
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.message || "Failed to mark all notifications as read");
  }

  return data;
};

// Delete notification
export const deleteNotification = async (notificationId) => {
  const res = await apiFetch(`/notifications/${notificationId}`, {
    method: "DELETE",
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.message || "Failed to delete notification");
  }

  return data;
};
