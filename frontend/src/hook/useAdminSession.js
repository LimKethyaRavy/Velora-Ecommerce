import React from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/feature/context/AuthContext";
import { api } from "@/libs/api";

const INACTIVITY_LIMIT = 60 * 60 * 1000;
const HEARTBEAT_INTERVAL = 30 * 1000;

const ADMIN_ROLES = ["super_admin", "admin", "staff"];
const useAdminSession = () => {
  const { adminToken, adminUser, logoutAdmin } = useAuth();

  const navigate = useNavigate();
  const lastInteraction = useRef(Date.now());
  const hasActivity = useRef(false);
  const expired = useRef(false);

  useEffect(() => {
    const role = String(adminUser?.role ?? "").toLowerCase();

    if (!adminToken || !ADMIN_ROLES.includes(role)) {
      return;
    }

    let inactivityTimer;

    const expireSession = () => {
      if (expired.current) return;

      expired.current = true;
      logoutAdmin();
      navigate("/admin/login", { replace: true });
    };

    const resetInactivityTimer = () => {
      lastInteraction.current = Date.now();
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

    // Initial heartbeat when entering an admin-enabled area.
    const sendHeartbeat = async () => {
      try {
        await api.post("/admin/session/heartbeat");
        hasActivity.current = false;
      } catch (error) {
        if (error.response?.status === 401) {
          expireSession();
        } else {
          console.error("Admin heartbeat failed:", error);
        }
      }
    };

    resetInactivityTimer();
    sendHeartbeat();

    const heartbeatTimer = setInterval(() => {
      if (hasActivity.current) {
        sendHeartbeat();
      }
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
