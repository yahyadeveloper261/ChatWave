
import { useEffect, useState } from "react";

import {
  MessageCircle,
  Users,
  LogOut,
  User,
} from "lucide-react";

import NotificationBell from "./NotificationBell";
import { getMyProfile } from "../services/userApi";
import { logoutUser } from "../services/authApi";

const Sidebar = ({
  onNotificationClick,
  activeSection,
  onSectionChange,
  onProfileClick,
  showProfile,
}) => {
  const [user, setUser] = useState(null);
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const data = await getMyProfile();
        setUser(data.user);
      } catch (error) {
        console.log("Sidebar Profile Error:", error.message);
      }
    };

    fetchProfile();
  }, []);

  const handleLogout = async () => {
    if (loggingOut) return;

    try {
      setLoggingOut(true);
      await logoutUser();
    } catch (error) {
      console.log("Logout Error:", error.message);
    } finally {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      window.location.href = "/login";
    }
  };

  const navClass = (section) =>
    `flex h-12 w-12 items-center justify-center rounded-xl transition-all duration-200 ${
      !showProfile && activeSection === section
        ? "bg-white text-green-700 shadow-md"
        : "text-green-100 hover:bg-green-600 hover:text-white"
    }`;

  return (
    <aside className="z-20 flex h-dvh w-20 shrink-0 flex-col items-center border-r border-green-600 bg-green-700 py-5 text-white shadow-lg">

      <nav className="flex flex-1 flex-col items-center gap-5">

        {/* Profile */}
        <button
          type="button"
          title="My Profile"
          onClick={onProfileClick}
          className={`flex h-12 w-12 items-center justify-center overflow-hidden rounded-full border-[3px] transition-all ${
            showProfile
              ? "border-white ring-4 ring-green-500"
              : "border-green-300 hover:border-white"
          }`}
        >
          {user?.profilePicture ? (
            <img
              src={user.profilePicture}
              alt="Profile"
              className="h-full w-full object-cover"
            />
          ) : (
            <User size={23} />
          )}
        </button>

        {/* Chats */}
        <button
          type="button"
          title="Chats"
          onClick={() => onSectionChange("chats")}
          className={navClass("chats")}
        >
          <MessageCircle size={23} />
        </button>

        {/* Groups */}
        <button
          type="button"
          title="Groups"
          onClick={() => onSectionChange("groups")}
          className={navClass("groups")}
        >
          <Users size={23} />
        </button>

        {/* Notifications */}
        <div className="relative z-[9999] flex h-12 w-12 items-center justify-center">
          <NotificationBell
            onNotificationClick={onNotificationClick}
          />
        </div>

      {/* Logout */}
      <button
        type="button"
        onClick={handleLogout}
        disabled={loggingOut}
        title="Logout"
        className="flex h-12 w-12 items-center justify-center rounded-xl text-green-100 transition-all duration-200 hover:bg-red-500 hover:text-white disabled:cursor-wait disabled:opacity-50"
      >
        <LogOut size={23} />
      </button>
       
      </nav>


    </aside>
  );
};

export default Sidebar;
