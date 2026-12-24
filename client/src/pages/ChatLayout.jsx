
import { useEffect, useState } from "react";
import { MessageCircle, Users } from "lucide-react";

import Sidebar from "../components/Sidebar";
import ConversationList from "../components/CoversationList";
import ChatWindow from "../components/ChatWindow";
import NewChat from "../components/NewChat";
import Profile from "./Profile";
import { socket } from "../services/socket";

const ChatLayout = () => {
  const [selectedConversation, setSelectedConversation] = useState(null);
  const [selectedMessageId, setSelectedMessageId] = useState(null);
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [showChat, setShowChat] = useState(false);
  const [activeSection, setActiveSection] = useState("chats");
  const [showProfile, setShowProfile] = useState(false);

  useEffect(() => {
    const handleConnect = () => {
      console.log("Socket connected:", socket.id);

      socket.emit("getOnlineUsers", (users) => {
        const onlineList = Array.isArray(users)
          ? users
          : users?.onlineUsers || users?.data || [];

        setOnlineUsers(onlineList);
      });
    };

    const handleConnectError = (error) => {
      console.log("Socket connection error:", error.message);
    };

    const handleUserOnline = (data) => {
      const userId = data?.userId || data?._id || data;

      setOnlineUsers((prev) =>
        prev.some((id) => String(id) === String(userId))
          ? prev
          : [...prev, userId]
      );
    };

    const handleUserOffline = (data) => {
      const userId = data?.userId || data?._id || data;

      setOnlineUsers((prev) =>
        prev.filter((id) => String(id) !== String(userId))
      );
    };

    socket.on("connect", handleConnect);
    socket.on("connect_error", handleConnectError);
    socket.on("userOnline", handleUserOnline);
    socket.on("userOffline", handleUserOffline);

    socket.connect();

    if (socket.connected) {
      handleConnect();
    }

    return () => {
      socket.off("connect", handleConnect);
      socket.off("connect_error", handleConnectError);
      socket.off("userOnline", handleUserOnline);
      socket.off("userOffline", handleUserOffline);
      socket.disconnect();
    };
  }, []);

  const handleSectionChange = (section) => {
    setActiveSection(section);
    setSelectedConversation(null);
    setSelectedMessageId(null);
    setShowChat(false);
    setShowProfile(false);
  };

  const handleProfileClick = () => {
    setShowProfile(true);
    setShowChat(true);
  };

  const handleSelectConversation = (conversation) => {
    setSelectedConversation(conversation);
    setSelectedMessageId(null);
    setShowProfile(false);
    setShowChat(true);
  };

  const handleNotificationClick = (notification) => {
    const conversation = notification.conversation;

    if (!conversation || typeof conversation !== "object") {
      console.log("Conversation data not available");
      return;
    }

    setSelectedConversation(conversation);
    setActiveSection(conversation.isGroup ? "groups" : "chats");
    setShowProfile(false);

    setSelectedMessageId(
      notification.message?._id || notification.message || null
    );

    setShowChat(true);
  };

  const handleConversationCreated = (data) => {
    const conversation = data.conversation || data.data || data;

    setSelectedConversation(conversation);
    setActiveSection(conversation.isGroup ? "groups" : "chats");
    setSelectedMessageId(null);
    setShowProfile(false);
    setShowChat(true);

    setRefreshTrigger((prev) => prev + 1);
  };

  const handleBackToChats = () => {
    setShowChat(false);
    setShowProfile(false);
  };

  return (
    <main className="ml-20 flex h-dvh min-h-0 w-[calc(100%-5rem)] overflow-hidden bg-[#f0f2f5]">

      {/* Sidebar */}
      <aside className="fixed left-0 top-0 z-40 h-dvh w-20 overflow-hidden">
        <Sidebar
          onNotificationClick={handleNotificationClick}
          activeSection={activeSection}
          onSectionChange={handleSectionChange}
          onProfileClick={handleProfileClick}
          showProfile={showProfile}
        />
      </aside>

      {/* Conversation Panel */}
      <section
        className={`flex h-full min-h-0 w-full shrink-0 flex-col overflow-hidden border-r border-gray-200 bg-white md:w-[360px] ${
          showChat ? "hidden md:flex" : "flex"
        }`}
      >
        {/* Header */}
        <header className="flex h-[56px] shrink-0 items-center gap-2 border-b border-gray-200 bg-[#f0f2f5] px-4">
          {activeSection === "groups" ? (
            <Users size={21} className="text-[#00a884]" />
          ) : (
            <MessageCircle size={21} className="text-[#00a884]" />
          )}

          <h1 className="text-lg font-semibold text-[#111b21]">
            {activeSection === "groups" ? "Groups" : "ChatWave"}
          </h1>
        </header>

        {/* New Chat */}
        <div className="shrink-0 overflow-hidden border-b border-gray-100">
          <NewChat
            onConversationCreated={handleConversationCreated}
          />
        </div>

        {/* Conversation List */}
        <div className="min-h-0 flex-1 overflow-hidden">
          <ConversationList
            onSelectConversation={handleSelectConversation}
            selectedId={
              selectedConversation?._id ||
              selectedConversation?.id
            }
            refreshTrigger={refreshTrigger}
            onlineUsers={onlineUsers}
            filterType={activeSection}
          />
        </div>
      </section>

      {/* Right Panel */}
      <section
        className={`h-full min-h-0 min-w-0 flex-1 overflow-hidden bg-white ${
          showChat ? "flex" : "hidden md:flex"
        }`}
      >
        {showProfile ? (
          <Profile />
        ) : (
          <ChatWindow
            conversation={selectedConversation}
            targetMessageId={selectedMessageId}
            onBack={handleBackToChats}
            showBackButton={showChat}
          />
        )}
      </section>

    </main>
  );
};

export default ChatLayout;
