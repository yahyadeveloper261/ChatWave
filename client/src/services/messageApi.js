
import { apiFetch } from "./apiClient";

// Get conversation messages
export const getMessages = async (conversationId, before = "") => {
  const query = before ? `?before=${before}` : "";

  const res = await apiFetch(
    `/conversations/${conversationId}/messages${query}`
  );

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.message || "Failed to fetch messages");
  }

  return data;
};

// Send text message
// Send text or image message
export const sendMessage = async (
  conversationId,
  text = "",
  image = null
) => {
  const formData = new FormData();

  if (text.trim()) {
    formData.append("text", text.trim());
  }

  if (image) {
    formData.append("image", image);
  }

  const res = await apiFetch(
    `/conversations/${conversationId}/messages`,
    {
      method: "POST",
      body: formData,
    }
  );

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.message || "Failed to send message");
  }

  return data;
};
// Mark messages as seen
export const markMessagesAsSeen = async (conversationId) => {
  const res = await apiFetch(
    `/conversations/${conversationId}/messages/seen`,
    {
      method: "PATCH",
    }
  );

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.message || "Failed to mark messages as seen");
  }

  return data;
};

// Toggle Emoji Reaction
export const toggleReaction = async (messageId, emoji) => {
  const res = await apiFetch(
    `/messages/${messageId}/reaction`,
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ emoji }),
    }
  );

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.message || "Failed to update reaction");
  }

  return data;
};