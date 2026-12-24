
import { apiFetch } from "./apiClient";

// 1. Create one-to-one conversation
export const createConversation = async (userId) => {
  const res = await apiFetch("/conversations", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ receiverId: userId }),
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.message || "Failed to create conversation");
  }

  return data;
};

// 2. Create group conversation
export const createGroupConversation = async (groupData) => {
  const res = await apiFetch("/conversations/group", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(groupData),
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.message || "Failed to create group");
  }

  return data;
};

// 3. Get logged-in user's conversations
export const getMyConversations = async () => {
  const res = await apiFetch("/conversations");
  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.message || "Failed to fetch conversations");
  }

  return data;
};

// 4. Get specific conversation
export const getConversationById = async (conversationId) => {
  const res = await apiFetch(`/conversations/${conversationId}`);
  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.message || "Failed to fetch conversation");
  }

  return data;
};

// 5. Delete conversation
export const deleteConversation = async (conversationId) => {
  const res = await apiFetch(`/conversations/${conversationId}`, {
    method: "DELETE",
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.message || "Failed to delete conversation");
  }

  return data;
};

// 6. Add group member
export const addGroupMember = async (conversationId, userId) => {
  const res = await apiFetch(`/conversations/${conversationId}/members`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ userId }),
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.message || "Failed to add group member");
  }

  return data;
};

// 7. Remove group member
export const removeGroupMember = async (conversationId, userId) => {
  const res = await apiFetch(`/conversations/${conversationId}/members`, {
    method: "DELETE",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ userId }),
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.message || "Failed to remove group member");
  }

  return data;
};

// 8. Leave group
export const leaveGroup = async (conversationId) => {
  const res = await apiFetch(`/conversations/${conversationId}/leave`, {
    method: "POST",
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.message || "Failed to leave group");
  }

  return data;
};

// 9. Update group name
export const updateGroup = async (conversationId, groupData) => {
  const res = await apiFetch(`/conversations/${conversationId}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(groupData),
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.message || "Failed to update group");
  }

  return data;
};
