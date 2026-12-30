import { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/feature/context/AuthContext";
import { api } from "@/libs/api";

const INACTIVITY_LIMIT = 3 * 60 * 1000;
const HEARTBEAT_INTERVAL = 30 * 1000;

const ADMIN_ROLES = ["super_admin", "admin", "staff"];

const useAdminSession = () => {
  const { adminToken, adminUser, logoutAdmin } = useAuth();
  const navigate = useNavigate();

  const hasActivity = useRef(false);
  const expired = useRef(false);
  const isSending = useRef(false);

  useEffect(() => {
    const role = String(adminUser?.role ?? "").toLowerCase();

    if (!adminToken || !ADMIN_ROLES.includes(role)) {
      return;
    }

    let inactivityTimer;

    // Reset this when a new session effect starts.
    expired.current = false;
    hasActivity.current = false;
    isSending.current = false;

    const expireSession = () => {
      if (expired.current) return;

      expired.current = true;

      logoutAdmin();
      navigate("/admin/login", { replace: true });
    };

    const resetInactivityTimer = () => {
      if (expired.current) return;

      hasActivity.current = true;

      clearTimeout(inactivityTimer);

      inactivityTimer = setTimeout(() => {
        expireSession();
      }, INACTIVITY_LIMIT);
    };

    const activityEvents = [
      "mousemove",
      "mousedown",
      "keydown",
      "scroll",
      "touchstart",
      "click",
    ];

    activityEvents.forEach((event) => {
      window.addEventListener(event, resetInactivityTimer, {
        passive: true,
      });
    });

    const sendHeartbeat = async (force = false) => {
      if (isSending.current || (!force && !hasActivity.current)) {
        return;
      }

      // Consume current activity before sending.
      // New activity during the request will set it back to true.
      hasActivity.current = false;
      isSending.current = true;

      try {
        await api.post("/admin/session/heartbeat");
      } catch (error) {
        if (error.response?.status === 401) {
          expireSession();
        } else {
          // Retry at the next interval if the request failed.
          hasActivity.current = true;
          console.error("Admin heartbeat failed:", error);
        }
      } finally {
        isSending.current = false;
      }
    };

    // Start the inactivity timer and initialize backend activity.
    resetInactivityTimer();
    sendHeartbeat(true);

    const heartbeatTimer = setInterval(() => {
      sendHeartbeat();
    }, HEARTBEAT_INTERVAL);

    return () => {
      clearTimeout(inactivityTimer);
      clearInterval(heartbeatTimer);

      activityEvents.forEach((event) => {
        window.removeEventListener(event, resetInactivityTimer);
      });
    };
  }, [adminToken, adminUser?.role, logoutAdmin, navigate]);
};

export default useAdminSession;
