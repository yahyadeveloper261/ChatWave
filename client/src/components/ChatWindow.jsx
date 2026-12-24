
import { useEffect, useRef, useState } from "react";

import {
  Send,
  MessageCircle,
  CheckCheck,
  User,
  ArrowLeft,
  Paperclip,
  X,
} from "lucide-react";

import { socket } from "../services/socket";

import {
  getMessages,
  toggleReaction,
  sendMessage,
} from "../services/messageApi";

const EMOJIS = ["❤️", "😂", "😮", "😢", "👍", "🔥"];

const ChatWindow = ({
  conversation,
  targetMessageId,
  onBack,
  showBackButton,
}) => {
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [typingUserId, setTypingUserId] = useState(null);
  const [reactingMessageId, setReactingMessageId] = useState(null);

  // Image states
  const [selectedImage, setSelectedImage] = useState(null);
  const [imagePreview, setImagePreview] = useState("");

  const typingTimeout = useRef(null);
  const messagesEndRef = useRef(null);
  const imageInputRef = useRef(null);

  const conversationId = conversation?._id || conversation?.id;

  const currentUser = JSON.parse(
    localStorage.getItem("user") || "null"
  );

  const currentUserId = currentUser?._id || currentUser?.id;

  // Mark messages as seen
  const markAsSeen = () => {
    if (!conversationId || !socket.connected) return;

    socket.emit("markAsSeen", { conversationId }, (response) => {
      if (!response?.success) {
        console.log("Mark as seen error:", response?.message);
      }
    });
  };

  // Join conversation room
  useEffect(() => {
    if (!conversationId) return;

    const joinRoom = () => {
      socket.emit("joinConversation", conversationId, (response) => {
        if (response?.success) {
          markAsSeen();
        } else {
          console.log("Join room error:", response?.message);
        }
      });
    };

    if (socket.connected) {
      joinRoom();
    } else {
      socket.on("connect", joinRoom);
    }

    return () => socket.off("connect", joinRoom);
  }, [conversationId]);

  // Fetch previous messages
  useEffect(() => {
    if (!conversationId) {
      setMessages([]);
      return;
    }

    const fetchMessages = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await getMessages(conversationId);
        setMessages(data.messages || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchMessages();
  }, [conversationId]);

  // Scroll to notification message
  useEffect(() => {
    if (!targetMessageId || loading || !messages.length) return;

    const timer = setTimeout(() => {
      document
        .getElementById(`message-${targetMessageId}`)
        ?.scrollIntoView({
          behavior: "smooth",
          block: "center",
        });
    }, 100);

    return () => clearTimeout(timer);
  }, [targetMessageId, messages, loading]);

  // Auto scroll
  useEffect(() => {
    if (!targetMessageId) {
      messagesEndRef.current?.scrollIntoView({
        behavior: "smooth",
      });
    }
  }, [messages, typingUserId, targetMessageId]);

  // Receive real-time messages
  useEffect(() => {
    if (!conversationId) return;

    const handleReceiveMessage = (message) => {
      const messageConversationId =
        message.conversation?._id || message.conversation;

      if (String(messageConversationId) !== String(conversationId)) {
        return;
      }

      const senderId = message.sender?._id || message.sender;

      setMessages((prev) => {
        const exists = prev.some(
          (item) => String(item._id) === String(message._id)
        );

        if (exists) return prev;

        return [...prev, message];
      });

      if (String(senderId) !== String(currentUserId)) {
        markAsSeen();
      }
    };

    socket.on("receiveMessage", handleReceiveMessage);

    return () => {
      socket.off("receiveMessage", handleReceiveMessage);
    };
  }, [conversationId, currentUserId]);

  // Receive seen updates
  useEffect(() => {
    if (!conversationId) return;

    const handleMessagesSeen = (data) => {
      if (String(data.conversationId) !== String(conversationId)) {
        return;
      }

      const { userId, messageIds } = data;

      setMessages((prev) =>
        prev.map((message) => {
          if (!messageIds?.includes(String(message._id))) {
            return message;
          }

          const existingSeenBy = message.seenBy || [];

          const alreadySeen = existingSeenBy.some((id) => {
            const seenUserId = id?._id || id;
            return String(seenUserId) === String(userId);
          });

          if (alreadySeen) return message;

          return {
            ...message,
            seenBy: [...existingSeenBy, userId],
          };
        })
      );
    };

    socket.on("messagesSeen", handleMessagesSeen);

    return () => socket.off("messagesSeen", handleMessagesSeen);
  }, [conversationId]);

  // Receive real-time reaction updates
  useEffect(() => {
    if (!conversationId) return;

    const handleReactionUpdated = (data) => {
      if (!data?.messageId) return;

      setMessages((prev) =>
        prev.map((message) =>
          String(message._id) === String(data.messageId)
            ? {
                ...message,
                reactions: data.reactions || [],
              }
            : message
        )
      );
    };

    socket.on("reactionUpdated", handleReactionUpdated);

    return () => {
      socket.off("reactionUpdated", handleReactionUpdated);
    };
  }, [conversationId]);

  // Toggle emoji reaction
  const handleReaction = async (messageId, emoji) => {
    if (reactingMessageId) return;

    try {
      setReactingMessageId(messageId);
      setError("");

      const data = await toggleReaction(messageId, emoji);

      setMessages((prev) =>
        prev.map((message) =>
          String(message._id) === String(messageId)
            ? {
                ...message,
                reactions: data.data || [],
              }
            : message
        )
      );
    } catch (err) {
      setError(err.message || "Reaction update failed");
    } finally {
      setReactingMessageId(null);
    }
  };

  // Typing indicator
  useEffect(() => {
    if (!conversationId) return;

    const handleTyping = (data) => {
      if (
        String(data.conversationId) === String(conversationId) &&
        String(data.userId) !== String(currentUserId)
      ) {
        setTypingUserId(data.userId);
      }
    };

    const handleStopTyping = (data) => {
      if (String(data.conversationId) === String(conversationId)) {
        setTypingUserId(null);
      }
    };

    socket.on("typing", handleTyping);
    socket.on("stopTyping", handleStopTyping);

    return () => {
      socket.off("typing", handleTyping);
      socket.off("stopTyping", handleStopTyping);
    };
  }, [conversationId, currentUserId]);

  // Handle input typing
  const handleTextChange = (e) => {
    const value = e.target.value;
    setText(value);

    if (!conversationId || !socket.connected) return;

    clearTimeout(typingTimeout.current);

    if (value.trim()) {
      socket.emit("typing", { conversationId });

      typingTimeout.current = setTimeout(() => {
        socket.emit("stopTyping", { conversationId });
      }, 3000);
    } else {
      socket.emit("stopTyping", { conversationId });
    }
  };

  // Select image
  const handleImageSelect = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image.");
      e.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Image size must be less than 5MB.");
      e.target.value = "";
      return;
    }

    setError("");
    setSelectedImage(file);
    setImagePreview(URL.createObjectURL(file));
  };

  // Remove selected image
  const handleRemoveImage = () => {
    setSelectedImage(null);
    setImagePreview("");

    if (imageInputRef.current) {
      imageInputRef.current.value = "";
    }
  };

  // Clean up image preview URL
  useEffect(() => {
    return () => {
      if (imagePreview) {
        URL.revokeObjectURL(imagePreview);
      }
    };
  }, [imagePreview]);

  // Send text or image message
  const handleSendMessage = async (e) => {
    e.preventDefault();

    if (
      (!text.trim() && !selectedImage) ||
      !conversationId ||
      sending
    ) {
      return;
    }

    clearTimeout(typingTimeout.current);

    if (socket.connected) {
      socket.emit("stopTyping", { conversationId });
    }

    try {
      setSending(true);
      setError("");

      await sendMessage(
        conversationId,
        text,
        selectedImage
      );

      setText("");
      setSelectedImage(null);
      setImagePreview("");

      if (imageInputRef.current) {
        imageInputRef.current.value = "";
      }
    } catch (err) {
      setError(err.message || "Message could not be sent");
    } finally {
      setSending(false);
    }
  };

  // Other participant
  const otherUser = conversation?.participants?.find((user) => {
    const id = user?._id || user;
    return String(id) !== String(currentUserId);
  });

  const typingUserName = otherUser?.name || "User";

  const chatName =
    conversation?.name ||
    conversation?.groupName ||
    typingUserName;

  const profilePicture = conversation?.isGroup
    ? conversation?.profilePicture
    : otherUser?.profilePicture;

  const isGroup = Boolean(conversation?.isGroup);

  // Clear timer
  useEffect(() => {
    return () => clearTimeout(typingTimeout.current);
  }, []);

  return (
    <section className="flex h-full min-h-0 min-w-0 flex-1 flex-col bg-white">

      {conversation ? (
        <>
          {/* Chat Header */}
          <header className="z-10 flex shrink-0 items-center gap-3 border-b border-gray-200 bg-[#f0f2f5] px-3 py-2.5 sm:px-5">

            {showBackButton && (
              <button
                type="button"
                onClick={onBack}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-gray-600 transition hover:bg-gray-200 md:hidden"
                aria-label="Back to chats"
              >
                <ArrowLeft size={21} />
              </button>
            )}

            <div className="relative shrink-0">
              {profilePicture ? (
                <img
                  src={profilePicture}
                  alt={chatName}
                  className="h-11 w-11 rounded-full object-cover"
                />
              ) : (
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#dfe5e7] text-lg font-semibold text-gray-600">
                  {String(chatName || "U").charAt(0).toUpperCase()}
                </div>
              )}
            </div>

            <div className="min-w-0 flex-1">
              <h2 className="truncate text-[15px] font-semibold text-[#111b21]">
                {chatName}
              </h2>

              <p className="text-xs text-gray-500">
                {typingUserId
                  ? "typing..."
                  : isGroup
                    ? "Group conversation"
                    : "ChatWave"}
              </p>
            </div>

            <div className="flex h-9 w-9 items-center justify-center rounded-full text-[#54656f]">
              <MessageCircle size={21} />
            </div>
          </header>

          {/* Messages Area */}
          <div className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto overscroll-contain bg-[#efeae2] px-3 py-4 sm:px-6">

            {loading && (
              <p className="py-4 text-center text-sm text-gray-500">
                Loading messages...
              </p>
            )}

            {error && (
              <p className="mx-auto max-w-full rounded-lg bg-red-100 px-4 py-2 text-sm text-red-600">
                {error}
              </p>
            )}

            {!loading && messages.length === 0 && !error && (
              <div className="m-auto flex flex-col items-center text-center">
                <div className="mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-white text-[#54656f] shadow-sm">
                  <MessageCircle size={30} />
                </div>

                <h3 className="font-semibold text-[#41525d]">
                  Start your conversation!
                </h3>

                <p className="mt-1 text-sm text-gray-500">
                  Send a message to get started.
                </p>
              </div>
            )}

            {messages.map((message) => {
              const senderId =
                message.sender?._id || message.sender;

              const isOwnMessage =
                String(senderId) === String(currentUserId);

              const seenByOther = (message.seenBy || []).some((id) => {
                const seenUserId = id?._id || id;

                return String(seenUserId) !== String(currentUserId);
              });

              const reactions = message.reactions || [];

              // Group reactions by emoji
              const reactionSummary = EMOJIS.map((emoji) => {
                const matching = reactions.filter(
                  (reaction) => reaction.emoji === emoji
                );

                return {
                  emoji,
                  count: matching.length,
                  selected: matching.some((reaction) => {
                    const reactionUserId =
                      reaction.user?._id || reaction.user;

                    return (
                      String(reactionUserId) === String(currentUserId)
                    );
                  }),
                };
              }).filter((reaction) => reaction.count > 0);

              return (
                <div
                  key={message._id}
                  id={`message-${message._id}`}
                  className={`flex w-full ${
                    String(message._id) === String(targetMessageId)
                      ? "rounded-xl ring-2 ring-yellow-400"
                      : ""
                  } ${
                    isOwnMessage ? "justify-end" : "justify-start"
                  }`}
                >
                  <div className="max-w-[88%] sm:max-w-[70%]">

                    {/* Message Bubble */}
                    <div
                      className={`break-words overflow-hidden px-3 py-2 shadow-sm ${
                        isOwnMessage
                          ? "rounded-lg rounded-tr-none bg-[#d9fdd3] text-[#111b21]"
                          : "rounded-lg rounded-tl-none bg-white text-[#111b21]"
                      }`}
                    >
                      {!isOwnMessage && isGroup && (
                        <p className="mb-1 text-xs font-semibold text-[#008069]">
                          {message.sender?.name || "User"}
                        </p>
                      )}

                      {/* Message Image */}
                      {message.image && (
                        <a
                          href={message.image}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mb-2 block"
                        >
                          <img
                            src={message.image}
                            alt="Shared image"
                            loading="lazy"
                            className="max-h-[300px] w-full rounded-md object-contain"
                          />
                        </a>
                      )}

                      {/* Message Text */}
                      {message.text && (
                        <p className="whitespace-pre-wrap text-[14px] leading-relaxed">
                          {message.text}
                        </p>
                      )}

                      <div className="mt-1 flex items-center justify-end gap-1.5">
                        <span className="text-[10px] text-gray-500">
                          {message.createdAt
                            ? new Date(message.createdAt).toLocaleTimeString([], {
                                hour: "2-digit",
                                minute: "2-digit",
                              })
                            : ""}
                        </span>

                        {isOwnMessage && (
                          <span
                            className={`flex items-center ${
                              seenByOther
                                ? "text-[#53bdeb]"
                                : "text-gray-500"
                            }`}
                          >
                            <CheckCheck size={15} />
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Existing Reactions */}
                    {reactionSummary.length > 0 && (
                      <div className="mt-1 flex flex-wrap gap-1">
                        {reactionSummary.map((reaction) => (
                          <button
                            key={reaction.emoji}
                            type="button"
                            disabled={reactingMessageId === message._id}
                            onClick={() =>
                              handleReaction(message._id, reaction.emoji)
                            }
                            className={`flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs shadow-sm transition ${
                              reaction.selected
                                ? "border-green-400 bg-green-100"
                                : "border-gray-200 bg-white hover:bg-gray-100"
                            }`}
                            title="Click to remove or update your reaction"
                          >
                            <span>{reaction.emoji}</span>
                            <span className="text-gray-600">
                              {reaction.count}
                            </span>
                          </button>
                        ))}
                      </div>
                    )}

                    {/* Emoji Reaction Buttons */}
                    <div className="mt-1 flex flex-wrap gap-1">
                      {EMOJIS.map((emoji) => (
                        <button
                          key={emoji}
                          type="button"
                          disabled={reactingMessageId === message._id}
                          onClick={() =>
                            handleReaction(message._id, emoji)
                          }
                          className="flex h-7 w-7 items-center justify-center rounded-full bg-white/90 text-sm shadow-sm transition hover:scale-110 hover:bg-white disabled:cursor-wait disabled:opacity-50"
                          title={`React with ${emoji}`}
                        >
                          {emoji}
                        </button>
                      ))}
                    </div>

                  </div>
                </div>
              );
            })}

            {/* Typing Indicator */}
            {typingUserId && (
              <div className="flex w-fit items-center gap-2 self-start rounded-lg rounded-tl-none bg-white px-4 py-3 shadow-sm">
                <span className="flex gap-1">
                  <span className="h-2 w-2 animate-bounce rounded-full bg-gray-500" />
                  <span className="h-2 w-2 animate-bounce rounded-full bg-gray-500 [animation-delay:150ms]" />
                  <span className="h-2 w-2 animate-bounce rounded-full bg-gray-500 [animation-delay:300ms]" />
                </span>

                <span className="text-xs text-gray-500">
                  {typingUserName} is typing...
                </span>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Message Input */}
          <footer className="shrink-0 border-t border-gray-200 bg-[#f0f2f5] px-3 py-3 sm:px-5">

            {/* Image Preview */}
            {imagePreview && (
              <div className="mb-3 flex items-start gap-3 rounded-xl border border-gray-200 bg-white p-2 shadow-sm">
                <img
                  src={imagePreview}
                  alt="Selected image preview"
                  className="h-20 w-20 rounded-lg object-cover"
                />

                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-gray-700">
                    {selectedImage?.name}
                  </p>

                  <p className="mt-1 text-xs text-gray-500">
                    Image ready to send
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleRemoveImage}
                  disabled={sending}
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-gray-500 transition hover:bg-red-100 hover:text-red-600 disabled:opacity-50"
                  aria-label="Remove image"
                >
                  <X size={18} />
                </button>
              </div>
            )}

            <form
              onSubmit={handleSendMessage}
              className="flex items-center gap-2 rounded-full bg-white px-3 py-1.5 shadow-sm"
            >
              {/* Hidden Image Input */}
              <input
                ref={imageInputRef}
                type="file"
                accept="image/*"
                onChange={handleImageSelect}
                className="hidden"
              />

              {/* Image Attachment Button */}
              <button
                type="button"
                onClick={() => imageInputRef.current?.click()}
                disabled={sending}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[#54656f] transition hover:bg-gray-100 disabled:opacity-40"
                aria-label="Attach image"
                title="Attach image"
              >
                <Paperclip size={20} />
              </button>

              <input
                type="text"
                value={text}
                onChange={handleTextChange}
                placeholder="Type a message..."
                className="min-w-0 flex-1 bg-transparent px-2 py-2.5 text-sm text-[#111b21] outline-none placeholder:text-gray-500"
              />

              <button
                type="submit"
                disabled={
                  sending || (!text.trim() && !selectedImage)
                }
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#00a884] text-white transition hover:bg-[#008f72] disabled:cursor-not-allowed disabled:opacity-40"
                aria-label="Send message"
              >
                <Send size={18} />
              </button>
            </form>
          </footer>
        </>
      ) : (
        <div className="flex min-h-0 flex-1 flex-col items-center justify-center bg-[#f0f2f5] px-4 text-center">

          <div className="mb-5 flex h-24 w-24 items-center justify-center rounded-full bg-white text-[#00a884] shadow-sm">
            <MessageCircle size={45} strokeWidth={1.5} />
          </div>

          <h2 className="text-xl font-semibold text-[#41525d]">
            Welcome to ChatWave
          </h2>

          <p className="mt-2 max-w-sm text-sm leading-relaxed text-gray-500">
            Select a conversation from the sidebar or start a new chat to connect with your friends.
          </p>

          <div className="mt-5 flex items-center gap-2 text-xs font-medium text-[#008069]">
            <User size={15} />
            Your conversations, all in one place.
          </div>
        </div>
      )}
    </section>
  );
};

export default ChatWindow;
