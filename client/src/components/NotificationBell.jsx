import { useEffect, useState } from 'react';
import api from '../services/api';

const NotificationBell = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    let cancelled = false;

    const fetchNotifications = async () => {
      try {
        const response = await api.get('/notifications');
        if (!cancelled) {
          setNotifications(response.data);
        }
      } catch {
        if (!cancelled) {
          setNotifications([]);
        }
      }
    };

    fetchNotifications();
    const intervalId = window.setInterval(fetchNotifications, 30000);

    return () => {
      cancelled = true;
      window.clearInterval(intervalId);
    };
  }, []);

  const unreadCount = notifications.filter((notification) => !notification.isRead).length;

  const markAsRead = async (notificationId) => {
    try {
      await api.patch(`/notifications/${notificationId}/read`);
      setNotifications((current) =>
        current.map((notification) =>
          notification._id === notificationId ? { ...notification, isRead: true } : notification
        )
      );
    } catch {
      return;
    }
  };

  return (
    <div className="relative">
      <button
        className="relative inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/60 bg-white/70 text-slate-800 transition hover:bg-white"
        onClick={() => setIsOpen((current) => !current)}
        type="button"
      >
        <svg
          aria-hidden="true"
          className="h-5 w-5"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          viewBox="0 0 24 24"
        >
          <path
            d="M15 17h5l-1.4-1.4A2 2 0 0 1 18 14.2V11a6 6 0 1 0-12 0v3.2a2 2 0 0 1-.6 1.4L4 17h5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path d="M10 17a2 2 0 0 0 4 0" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        {unreadCount ? (
          <span className="absolute right-1 top-1 inline-flex min-h-5 min-w-5 items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white">
            {unreadCount}
          </span>
        ) : null}
      </button>

      {isOpen ? (
        <div className="panel absolute right-0 z-30 mt-3 w-[320px] p-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-slate-900">Notifications</h3>
            <span className="text-xs uppercase tracking-[0.2em] text-slate-500">{unreadCount} unread</span>
          </div>

          <div className="mt-4 space-y-3">
            {notifications.length ? (
              notifications.map((notification) => (
                <button
                  className={`w-full rounded-2xl border px-4 py-3 text-left transition ${
                    notification.isRead
                      ? 'border-slate-200 bg-slate-50 text-slate-600'
                      : 'border-amber-200 bg-amber-50 text-slate-800'
                  }`}
                  key={notification._id}
                  onClick={() => markAsRead(notification._id)}
                  type="button"
                >
                  <p className="text-sm font-medium leading-6">{notification.message}</p>
                  <p className="mt-2 text-xs uppercase tracking-[0.18em] text-slate-500">
                    {new Date(notification.createdAt).toLocaleString('en-IN')}
                  </p>
                </button>
              ))
            ) : (
              <div className="rounded-2xl bg-slate-50 px-4 py-8 text-center text-sm text-slate-500">
                No notifications yet.
              </div>
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
};

export default NotificationBell;
