
import { useEffect, useState } from "react";
import {
  MessageCircle,
  Users,
  X,
  Check,
} from "lucide-react";

import {
  createConversation,
  createGroupConversation,
} from "../services/conversationApi";

import { searchUsers } from "../services/userApi";

const NewChat = ({ onConversationCreated }) => {
  const [activeTab, setActiveTab] = useState("chat");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [userSearch, setUserSearch] = useState("");
  const [oneToOneResults, setOneToOneResults] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [oneToOneSearchLoading, setOneToOneSearchLoading] = useState(false);

  const [groupName, setGroupName] = useState("");
  const [search, setSearch] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [selectedMembers, setSelectedMembers] = useState([]);
  const [searchLoading, setSearchLoading] = useState(false);

  // One-to-one search
  useEffect(() => {
    if (userSearch.trim().length < 2) {
      setOneToOneResults([]);
      return;
    }

    let active = true;

    const timer = setTimeout(async () => {
      try {
        setOneToOneSearchLoading(true);
        const users = await searchUsers(userSearch.trim());

        if (active) setOneToOneResults(users);
      } catch (err) {
        if (active) {
          setError(err.message);
          setOneToOneResults([]);
        }
      } finally {
        if (active) setOneToOneSearchLoading(false);
      }
    }, 300);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [userSearch]);

  // Group member search
  useEffect(() => {
    if (search.trim().length < 2) {
      setSearchResults([]);
      return;
    }

    let active = true;

    const timer = setTimeout(async () => {
      try {
        setSearchLoading(true);
        const users = await searchUsers(search.trim());

        if (active) setSearchResults(users);
      } catch (err) {
        if (active) {
          setError(err.message);
          setSearchResults([]);
        }
      } finally {
        if (active) setSearchLoading(false);
      }
    }, 300);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [search]);

  // Create one-to-one chat
  const handleCreateChat = async (e) => {
    e.preventDefault();

    if (!selectedUser) {
      setError("Please select a user first");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const data = await createConversation(selectedUser._id);

      onConversationCreated?.(data);

      setSelectedUser(null);
      setUserSearch("");
      setOneToOneResults([]);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Toggle group member
  const toggleMember = (user) => {
    setSelectedMembers((prev) => {
      const exists = prev.some(
        (member) => member._id === user._id
      );

      return exists
        ? prev.filter((member) => member._id !== user._id)
        : [...prev, user];
    });
  };

  // Create group
  const handleCreateGroup = async (e) => {
    e.preventDefault();

    if (!groupName.trim()) {
      setError("Please enter group name");
      return;
    }

    if (selectedMembers.length === 0) {
      setError("Please select at least one member");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const data = await createGroupConversation({
        groupName: groupName.trim(),
        participants: selectedMembers.map(
          (member) => member._id
        ),
      });

      onConversationCreated?.(data);

      setGroupName("");
      setSearch("");
      setSearchResults([]);
      setSelectedMembers([]);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // User item
  const UserItem = ({ user, selected, onClick, group = false }) => (
    <button
      type="button"
      onClick={onClick}
      className={`flex w-full items-center gap-2 rounded-lg p-2 text-left transition ${
        selected ? "bg-green-50" : "hover:bg-gray-100"
      }`}
    >
      {user.profilePicture ? (
        <img
          src={user.profilePicture}
          alt={user.name}
          className="h-8 w-8 shrink-0 rounded-full object-cover"
        />
      ) : (
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gray-200 text-sm font-semibold text-gray-600">
          {user.name?.charAt(0).toUpperCase()}
        </div>
      )}

      <div className="min-w-0 flex-1">
        <p className="truncate text-xs font-semibold text-gray-800">
          {user.name}
        </p>
        <p className="truncate text-[10px] text-gray-500">
          {user.email}
        </p>
      </div>

      {group && (
        <span className="text-green-600">
          {selected ? <Check size={16} /> : "+"}
        </span>
      )}
    </button>
  );

  const inputClass =
    "w-full rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-xs outline-none transition focus:border-green-500 focus:bg-white";

  return (
    <div className="shrink-0 border-b border-gray-100 bg-white p-2.5">

      {/* Compact Heading */}
      <div className="mb-2 flex items-center justify-between">
        <h2 className="text-sm font-bold text-gray-800">
          New Conversation
        </h2>
        <MessageCircle size={17} className="text-green-600" />
      </div>

      {/* Tabs */}
      <div className="mb-2 grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => {
            setActiveTab("chat");
            setError("");
          }}
          className={`flex items-center justify-center gap-1.5 rounded-lg px-2 py-2 text-xs font-semibold transition ${
            activeTab === "chat"
              ? "bg-green-600 text-white"
              : "bg-gray-100 text-gray-600 hover:bg-gray-200"
          }`}
        >
          <MessageCircle size={14} />
          Start Chat
        </button>

        <button
          type="button"
          onClick={() => {
            setActiveTab("group");
            setError("");
          }}
          className={`flex items-center justify-center gap-1.5 rounded-lg px-2 py-2 text-xs font-semibold transition ${
            activeTab === "group"
              ? "bg-green-600 text-white"
              : "bg-gray-100 text-gray-600 hover:bg-gray-200"
          }`}
        >
          <Users size={14} />
          Create Group
        </button>
      </div>

      {/* One-to-One */}
      {activeTab === "chat" && (
        <form onSubmit={handleCreateChat} className="space-y-2">
          <input
            value={userSearch}
            onChange={(e) => {
              setUserSearch(e.target.value);
              setSelectedUser(null);
              setError("");
            }}
            placeholder="Search name or email..."
            className={inputClass}
          />

          {oneToOneSearchLoading && (
            <p className="text-[11px] text-gray-500">
              Searching users...
            </p>
          )}

          {oneToOneResults.length > 0 && (
            <div className="max-h-24 space-y-1 overflow-y-auto">
              {oneToOneResults.map((user) => (
                <UserItem
                  key={user._id}
                  user={user}
                  selected={selectedUser?._id === user._id}
                  onClick={() => {
                    setSelectedUser(user);
                    setUserSearch(user.name);
                    setOneToOneResults([]);
                    setError("");
                  }}
                />
              ))}
            </div>
          )}

          {userSearch.trim().length >= 2 &&
            !oneToOneSearchLoading &&
            oneToOneResults.length === 0 &&
            !selectedUser && (
              <p className="text-center text-[11px] text-gray-500">
                No users found.
              </p>
            )}

          {selectedUser && (
            <div className="flex items-center justify-between rounded-lg bg-green-50 px-2 py-1.5 text-xs text-green-700">
              <span className="truncate">
                Selected: <strong>{selectedUser.name}</strong>
              </span>
              <button
                type="button"
                onClick={() => {
                  setSelectedUser(null);
                  setUserSearch("");
                }}
              >
                <X size={14} />
              </button>
            </div>
          )}

          <button
            type="submit"
            disabled={loading || !selectedUser}
            className="w-full rounded-lg bg-green-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? "Creating..." : "Start Chat"}
          </button>
        </form>
      )}

      {/* Group */}
      {activeTab === "group" && (
        <form onSubmit={handleCreateGroup} className="space-y-2">
          <input
            value={groupName}
            onChange={(e) => setGroupName(e.target.value)}
            placeholder="Enter group name..."
            className={inputClass}
          />

          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search group members..."
            className={inputClass}
          />

          {searchLoading && (
            <p className="text-[11px] text-gray-500">
              Searching users...
            </p>
          )}

          {searchResults.length > 0 && (
            <div className="max-h-24 space-y-1 overflow-y-auto">
              {searchResults.map((user) => {
                const isSelected = selectedMembers.some(
                  (member) => member._id === user._id
                );

                return (
                  <UserItem
                    key={user._id}
                    user={user}
                    selected={isSelected}
                    group
                    onClick={() => toggleMember(user)}
                  />
                );
              })}
            </div>
          )}

          {search.trim().length >= 2 &&
            !searchLoading &&
            searchResults.length === 0 && (
              <p className="text-center text-[11px] text-gray-500">
                No users found.
              </p>
            )}

          {selectedMembers.length > 0 && (
            <div className="rounded-lg bg-green-50 p-2">
              <p className="mb-1 text-[11px] font-semibold text-green-800">
                Selected ({selectedMembers.length})
              </p>
              <div className="flex flex-wrap gap-1">
                {selectedMembers.map((member) => (
                  <button
                    type="button"
                    key={member._id}
                    onClick={() => toggleMember(member)}
                    className="rounded-full bg-white px-2 py-1 text-[10px] text-green-700"
                  >
                    {member.name} ×
                  </button>
                ))}
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-green-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-green-700 disabled:opacity-50"
          >
            {loading ? "Creating Group..." : "Create Group"}
          </button>
        </form>
      )}

      {error && (
        <p className="mt-2 rounded-lg bg-red-50 px-2 py-1.5 text-[11px] text-red-600">
          {error}
        </p>
      )}
    </div>
  );
};

export default NewChat;
