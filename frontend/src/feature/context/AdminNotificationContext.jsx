import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import echo, { configureEchoAuth } from "@/service/echo/echo";

const AdminNotificationContext = createContext(null);

const AdminNotificationProvider = ({ children }) => {
  const [latestOrderEvent, setLatestOrderEvent] = useState(null);

  const STORAGE_KEY = "velora_admin_notification";

  const [notifications, setNotifications] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch (error) {
      console.error("Failed to load notifications:", error);
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(notifications));
    } catch (error) {
      console.error("Failed to save notifications:", error);
    }
  }, [notifications]);

  const addNotification = useCallback((event) => {
    const notification = {
      id: `${Date.now()}-${event.order_id}`,
      type: "order.created",
      title: "New order received",
      message: `Order #${event.order_id} has been placed.`,
      order_id: event.order_id,
      total_amount: event.total_amount,
      status: event.status,
      payment_status: event.payment_status,
      created_at: new Date().toISOString(),
      read: false,
    };

    setNotifications((prev) => [notification, ...prev]);

    setLatestOrderEvent({
      ...event,
      receivedAt: Date.now(),
    });
  }, []);

  //   useEffect(() => {
  //     const adminToken = localStorage.getItem("admin_token");

  //     if(!adminToken) {return};

  //     configureEchoAuth(adminToken);

  //     console.log("Subscribe to admin.Orders...");

  //     const channel = echo.private("admin.orders");

  //     channel.subscribed(() => {
  //         console.log("Notification system subscribed successfully");
  //     });

  //     channel.listen(".order.created", (event) => {
  //         console.log("New order event received:", event);

  //         addNotification(event);
  //     });

  //     channel.error((error) => {
  //         console.error("Notification channel error:", error);
  //     });

  //     return () => {
  //         echo.leave("admin.orders");
  //         console.log("Notification system left admin.orders");
  //     }
  //   }, [addNotification]);
  useEffect(() => {
    const adminToken = localStorage.getItem("admin_token");

    console.log("Admin token available:", !!adminToken);

    if (!adminToken) return;

    configureEchoAuth(adminToken);

    console.log("Subscribing to admin.orders...");

    const channel = echo.private("admin.orders");

    channel.subscribed(() => {
      console.log("SUCCESS: Subscribed to admin.orders");
    });

    channel.listen(".order.created", (event) => {
      console.log("SUCCESS: New order event received:", event);

      addNotification(event);
    });

    channel.error((error) => {
      console.error("PRIVATE CHANNEL ERROR:", error);
    });

    return () => {
      console.log("Cleaning up admin.orders subscription");
      echo.leave("admin.orders");
    };
  }, [addNotification]);

  const unreadCount = notifications.filter(
    (notification) => !notification.read,
  ).length;

  const markAsRead = (id) => {
    setNotifications((prev) =>
      prev.map((notification) =>
        notification.id === id ? { ...notification, read: true } : notification,
      ),
    );
  };

  const markAllAsRead = () => {
    setNotifications((prev) =>
      prev.map((notification) => ({
        ...notification,
        read: true,
      })),
    );
  };

  const clearNotifications = () => {
    setNotifications([]);
  };

  const value = {
    notifications,
    unreadCount,
    latestOrderEvent,
    markAsRead,
    markAllAsRead,
    clearNotifications,
  };

  return (
    <AdminNotificationContext.Provider value={value}>
      {children}
    </AdminNotificationContext.Provider>
  );
};

export const useAdminNotifications = () => {
  const context = useContext(AdminNotificationContext);

  if (!context) {
    throw new Error(
      "useAdminNotifications must be used inside AdminNotificationProvider",
    );
  }

  return context;
};

export default AdminNotificationProvider;
