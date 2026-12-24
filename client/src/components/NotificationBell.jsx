
import { useEffect, useState } from "react";
import {
  Bell,
  CheckCheck,
  Trash2,
  X,
  MessageCircle,
  Heart,
  MessageSquare,
  Reply,
  UserPlus,
  BellRing,
} from "lucide-react";

import { socket } from "../services/socket";

import {
  getNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  deleteNotification,
} from "../services/notificationApi";

const NotificationBell = ({ onNotificationClick }) => {
  const [notifications, setNotifications] = useState([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const unreadCount = notifications.filter(
    (notification) => !notification.isRead
  ).length;

  // FETCH NOTIFICATIONS
  const fetchNotifications = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getNotifications();

      setNotifications((prev) => {
        const combined = [...(data.notifications || []), ...prev];

        const unique = Array.from(
          new Map(
            combined.map((item) => [item._id, item])
          ).values()
        );

        return unique
          .sort(
            (a, b) =>
              new Date(b.createdAt) - new Date(a.createdAt)
          )
          .slice(0, 20);
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // REAL-TIME NOTIFICATIONS
  useEffect(() => {
    fetchNotifications();

    const handleNewNotification = (notification) => {
      console.log("NEW REAL-TIME NOTIFICATION:", notification);

      setNotifications((prev) => {
        const exists = prev.some(
          (item) => item._id === notification._id
        );

        if (exists) return prev;

        return [notification, ...prev].slice(0, 20);
      });
    };

    socket.on("newNotification", handleNewNotification);

    return () => {
      socket.off("newNotification", handleNewNotification);
    };
  }, []);

  // MARK SINGLE AS READ
  const handleMarkAsRead = async (notificationId) => {
    try {
      await markNotificationAsRead(notificationId);

      setNotifications((prev) =>
        prev.map((notification) =>
          notification._id === notificationId
            ? { ...notification, isRead: true }
            : notification
        )
      );
    } catch (err) {
      setError(err.message);
    }
  };

  // OPEN CHAT FROM NOTIFICATION
  const handleOpenNotification = async (notification) => {
    try {
      if (!notification.isRead) {
        await markNotificationAsRead(notification._id);

        setNotifications((prev) =>
          prev.map((item) =>
            item._id === notification._id
              ? { ...item, isRead: true }
              : item
          )
        );
      }

      onNotificationClick?.(notification);
      setOpen(false);
    } catch (err) {
      setError(err.message);
    }
  };

  // MARK ALL AS READ
  const handleMarkAllAsRead = async () => {
    try {
      await markAllNotificationsAsRead();

      setNotifications((prev) =>
        prev.map((notification) => ({
          ...notification,
          isRead: true,
        }))
      );
    } catch (err) {
      setError(err.message);
    }
  };

  // DELETE NOTIFICATION
  const handleDelete = async (notificationId) => {
    try {
      await deleteNotification(notificationId);

      setNotifications((prev) =>
        prev.filter(
          (notification) => notification._id !== notificationId
        )
      );
    } catch (err) {
      setError(err.message);
    }
  };

  // NOTIFICATION TEXT
  const getNotificationText = (type) => {
    const messages = {
      message: "sent you a message",
      like: "liked your content",
      comment: "commented on your content",
      reply: "replied to your comment",
      follow: "started following you",
    };

    return messages[type] || "sent you a notification";
  };

  // NOTIFICATION ICON
  const getNotificationIcon = (type) => {
    const icons = {
      message: MessageCircle,
      like: Heart,
      comment: MessageSquare,
      reply: Reply,
      follow: UserPlus,
    };

    return icons[type] || BellRing;
  };

  const getNotificationColor = (type) => {
    const colors = {
      message: "bg-blue-100 text-blue-600",
      like: "bg-rose-100 text-rose-600",
      comment: "bg-violet-100 text-violet-600",
      reply: "bg-amber-100 text-amber-600",
      follow: "bg-green-100 text-green-600",
    };

    return colors[type] || "bg-gray-100 text-gray-600";
  };

  return (
    <div className="relative">

      {/* NOTIFICATION BUTTON */}
      <button
        type="button"
        onClick={() => {
          setOpen((prev) => !prev);

          if (!open) fetchNotifications();
        }}
        className={`relative flex h-12 w-12 items-center justify-center rounded-xl transition-all duration-200 ${
          open
            ? "bg-green-600 text-white"
            : "text-green-100 hover:bg-green-600 hover:text-white"
        }`}
        aria-label="Notifications"
        title="Notifications"
      >
        <Bell size={23} />

        {unreadCount > 0 && (
          <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full border-2 border-green-700 bg-red-500 px-1 text-[10px] font-bold text-white">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </button>

      {/* NOTIFICATION DROPDOWN */}
      {open && (
        <div className="fixed left-[88px] top-1/2 z-[9999] flex max-h-[80vh] w-[min(380px,calc(100vw-104px))] -translate-y-1/2 flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-2xl">

          {/* HEADER */}
          <div className="flex shrink-0 items-center justify-between border-b border-gray-100 bg-white px-4 py-4">

            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-green-100 text-green-700">
                <BellRing size={20} />
              </div>

              <div>
                <h3 className="font-bold text-gray-800">
                  Notifications
                </h3>

                <p className="mt-0.5 text-xs text-gray-400">
                  {unreadCount} unread notifications
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded-lg p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700"
              aria-label="Close notifications"
            >
              <X size={19} />
            </button>
          </div>

          {/* ACTION BAR */}
          {unreadCount > 0 && (
            <div className="flex shrink-0 justify-end border-b border-gray-100 bg-gray-50 px-4 py-2">
              <button
                type="button"
                onClick={handleMarkAllAsRead}
                className="flex items-center gap-1.5 text-xs font-semibold text-green-700 transition hover:text-green-900"
              >
                <CheckCheck size={15} />
                Mark all as read
              </button>
            </div>
          )}

          {/* NOTIFICATION LIST */}
          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">

            {loading ? (
              <div className="space-y-4 p-5">
                {[1, 2, 3].map((item) => (
                  <div key={item} className="flex animate-pulse gap-3">
                    <div className="h-11 w-11 rounded-full bg-gray-200" />

                    <div className="flex-1 space-y-2 pt-1">
                      <div className="h-3 w-3/4 rounded bg-gray-200" />
                      <div className="h-3 w-1/2 rounded bg-gray-100" />
                    </div>
                  </div>
                ))}
              </div>
            ) : error ? (
              <div className="p-8 text-center">
                <p className="text-sm text-red-500">{error}</p>

                <button
                  type="button"
                  onClick={fetchNotifications}
                  className="mt-3 text-xs font-semibold text-green-700 hover:underline"
                >
                  Try again
                </button>
              </div>
            ) : notifications.length === 0 ? (
              <div className="px-5 py-12 text-center">
                <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-gray-100 text-gray-400">
                  <Bell size={27} />
                </div>

                <p className="font-semibold text-gray-700">
                  No notifications yet
                </p>

                <p className="mt-1 text-xs text-gray-400">
                  New notifications will appear here.
                </p>
              </div>
            ) : (
              notifications.map((notification) => {
                const NotificationIcon = getNotificationIcon(
                  notification.type
                );

                return (
                  <div
                    key={notification._id}
                    onClick={() => handleOpenNotification(notification)}
                    className={`group flex cursor-pointer gap-3 border-b border-gray-100 px-4 py-4 transition hover:bg-gray-50 ${
                      notification.isRead
                        ? "bg-white"
                        : "bg-green-50/70"
                    }`}
                  >

                    {/* ICON */}
                    <div
                      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${getNotificationColor(
                        notification.type
                      )}`}
                    >
                      <NotificationIcon size={19} />
                    </div>

                    {/* CONTENT */}
                    <div className="min-w-0 flex-1">

                      <p className="break-words text-sm leading-5 text-gray-700">
                        <span className="font-bold text-gray-900">
                          {notification.sender?.name || "Someone"}
                        </span>{" "}
                        {getNotificationText(notification.type)}
                      </p>

                      <p className="mt-2 text-[11px] text-gray-400">
                        {new Date(
                          notification.createdAt
                        ).toLocaleString()}
                      </p>

                      {!notification.isRead && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleMarkAsRead(notification._id);
                          }}
                          className="mt-2 flex items-center gap-1 text-xs font-semibold text-green-700 hover:text-green-900 hover:underline"
                        >
                          <CheckCheck size={14} />
                          Mark as read
                        </button>
                      )}
                    </div>

                    {/* UNREAD INDICATOR + DELETE */}
                    <div className="flex shrink-0 flex-col items-center justify-between">
                      {!notification.isRead && (
                        <span className="h-2 w-2 rounded-full bg-green-600" />
                      )}

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDelete(notification._id);
                        }}
                        className="rounded-lg p-2 text-gray-300 transition hover:bg-red-50 hover:text-red-500"
                        aria-label="Delete notification"
                        title="Delete notification"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>

                  </div>
                );
              })
            )}

          </div>

          {/* FOOTER */}
          <div className="shrink-0 border-t border-gray-100 bg-gray-50 px-4 py-3 text-center">
            <p className="text-[11px] font-medium text-gray-400">
              ChatWave Notifications
            </p>
          </div>

        </div>
      )}
    </div>
  );
};

export default NotificationBell;
