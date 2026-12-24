
import { useEffect, useState } from "react";
import { MessageCircle, Users } from "lucide-react";

import { getMyConversations } from "../services/conversationApi";

const ConversationList = ({
  onSelectConversation,
  selectedId,
  refreshTrigger,
  onlineUsers = [],
  filterType = "chats",
}) => {
  const [conversations, setConversations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const currentUser = JSON.parse(
    localStorage.getItem("user") || "null"
  );

  const currentUserId = currentUser?._id || currentUser?.id;

  useEffect(() => {
    const fetchConversations = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await getMyConversations();

        const list = Array.isArray(data)
          ? data
          : data.conversations || data.data?.conversations || [];

        setConversations(list);
      } catch (err) {
        setError(err.message || "Unable to load conversations");
      } finally {
        setLoading(false);
      }
    };

    fetchConversations();
  }, [refreshTrigger]);

  const formatTime = (date) => {
    if (!date) return "";

    const messageDate = new Date(date);

    if (Number.isNaN(messageDate.getTime())) return "";

    const today = new Date();

    if (messageDate.toDateString() === today.toDateString()) {
      return messageDate.toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      });
    }

    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);

    if (messageDate.toDateString() === yesterday.toDateString()) {
      return "Yesterday";
    }

    return messageDate.toLocaleDateString([], {
      day: "2-digit",
      month: "short",
    });
  };

  const filteredConversations = conversations.filter((chat) =>
    filterType === "groups"
      ? chat.isGroup === true
      : chat.isGroup !== true
  );

  return (
    <section className="flex h-full min-h-0 w-full flex-col overflow-hidden bg-white">

      {/* Heading */}
      <div className="shrink-0 border-b border-gray-100 px-4 py-3">
        <h2 className="text-base font-semibold text-[#111b21]">
          {filterType === "groups" ? "Your Groups" : "Chats"}
        </h2>

        <p className="mt-0.5 text-xs text-gray-500">
          {filterType === "groups"
            ? "Your group conversations"
            : "Your recent conversations"}
        </p>
      </div>

      {/* Loading */}
      {loading && (
        <div className="min-h-0 flex-1 space-y-2 overflow-hidden p-3">
          {[1, 2].map((item) => (
            <div
              key={item}
              className="flex animate-pulse items-center gap-3 py-3"
            >
              <div className="h-12 w-12 shrink-0 rounded-full bg-gray-200" />

              <div className="flex-1 space-y-2">
                <div className="h-3 w-2/3 rounded bg-gray-200" />
                <div className="h-3 w-full rounded bg-gray-100" />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Error */}
      {!loading && error && (
        <div className="m-3 rounded-lg bg-red-50 p-3 text-sm text-red-600">
          {error}
        </div>
      )}

      {/* Empty */}
      {!loading && !error && filteredConversations.length === 0 && (
        <div className="flex min-h-0 flex-1 flex-col items-center justify-center px-4 text-center">
          {filterType === "groups" ? (
            <Users size={35} className="mb-3 text-gray-400" />
          ) : (
            <MessageCircle size={35} className="mb-3 text-gray-400" />
          )}

          <p className="text-sm font-semibold text-gray-700">
            {filterType === "groups"
              ? "No groups yet"
              : "No conversations yet"}
          </p>

          <p className="mt-1 text-xs text-gray-400">
            {filterType === "groups"
              ? "Create a group to start chatting."
              : "Start a new chat to connect with someone."}
          </p>
        </div>
      )}

      {/* Conversation List */}
      {!loading && !error && filteredConversations.length > 0 && (
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
          {filteredConversations.map((chat) => {
            const id = chat._id || chat.id;
            const isGroup = Boolean(chat.isGroup);

            const otherUser = chat.participants?.find((user) => {
              const userId = user?._id || user;
              return String(userId) !== String(currentUserId);
            });

            const otherUserId = otherUser?._id || otherUser;

            const isOnline = onlineUsers.some(
              (userId) =>
                String(userId?._id || userId) === String(otherUserId)
            );

            const chatName =
              chat.name ||
              chat.groupName ||
              otherUser?.name ||
              "Conversation";

            const profilePicture = isGroup
              ? chat.profilePicture
              : otherUser?.profilePicture;

            const lastMessage =
              chat.lastMessage?.text ||
              chat.lastMessage?.content ||
              "Start chatting";

            const lastMessageTime = formatTime(
              chat.lastMessage?.createdAt ||
              chat.updatedAt ||
              chat.createdAt
            );

            const isSelected = String(selectedId) === String(id);

            const unreadCount = Number(chat.unreadCount) || 0;

            return (
              <button
                key={id}
                type="button"
                onClick={() => onSelectConversation(chat)}
                className={`flex w-full items-center gap-3 px-3 py-3 text-left transition ${
                  isSelected
                    ? "bg-[#f0f2f5]"
                    : "hover:bg-[#f5f6f6]"
                }`}
              >
                {/* Avatar */}
                <div className="relative shrink-0">
                  {profilePicture ? (
                    <img
                      src={profilePicture}
                      alt={chatName}
                      className="h-12 w-12 rounded-full object-cover"
                    />
                  ) : (
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#dfe5e7] text-lg font-semibold text-[#54656f]">
                      {String(chatName || "U").charAt(0).toUpperCase()}
                    </div>
                  )}

                  {!isGroup && (
                    <span
                      className={`absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-white ${
                        isOnline ? "bg-[#25d366]" : "bg-gray-400"
                      }`}
                    />
                  )}

                  {isGroup && (
                    <span className="absolute bottom-0 right-0 flex h-5 w-5 items-center justify-center rounded-full border-2 border-white bg-[#00a884] text-white">
                      <Users size={10} />
                    </span>
                  )}
                </div>

                {/* Chat Details */}
                <div className="min-w-0 flex-1 border-b border-gray-100 pb-3 pt-1">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="truncate text-sm font-medium text-[#111b21]">
                      {chatName}
                    </h3>

                    <span className="shrink-0 text-[10px] text-gray-400">
                      {lastMessageTime}
                    </span>
                  </div>

                  <div className="mt-1 flex items-center justify-between gap-2">
                    <p className="min-w-0 truncate text-xs text-[#667781]">
                      {lastMessage}
                    </p>

                    {unreadCount > 0 && (
                      <span className="flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-[#25d366] px-1.5 text-[10px] font-semibold text-white">
                        {unreadCount > 99 ? "99+" : unreadCount}
                      </span>
                    )}
                  </div>

                  {!isGroup && (
                    <p
                      className={`mt-1 text-[10px] ${
                        isOnline ? "text-[#00a884]" : "text-gray-400"
                      }`}
                    >
                      {isOnline ? "Online" : "Offline"}
                    </p>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
};

export default ConversationList;
