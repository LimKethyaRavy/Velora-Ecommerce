import Echo from "laravel-echo";
import Pusher from "pusher-js";

window.Pusher = Pusher;

const reverbScheme = import.meta.env.VITE_REVERB_SCHEME ?? "http";
const apiUrl = (
  import.meta.env.VITE_API_URL ?? "http://127.0.0.1:8000/api"
).replace(/\/api\/?$/, "");
const echo = new Echo({
  broadcaster: "reverb",

  key: import.meta.env.VITE_REVERB_APP_KEY,

  wsHost: import.meta.env.VITE_REVERB_HOST,
  wsPort: Number(import.meta.env.VITE_REVERB_PORT ?? 8080),
  wssPort: Number(import.meta.env.VITE_REVERB_PORT ?? 443),
  forceTLS: reverbScheme === "https",
  enabledTransports: ["ws", "wss"],

  authEndpoint: `${apiUrl}/broadcasting/auth`,

  auth: {
    headers: {
      Authorization: `Bearer ${localStorage.getItem("admin_token")}`,
      Accept: "application/json",
    },
  },
});

export const configureEchoAuth = (token) => {
  const authorization = token ? `Bearer ${token}` : "";
  const authOptions = echo.options?.auth ?? echo.connector?.pusher?.config?.auth;

  if (authOptions?.headers) {
    authOptions.headers.Authorization = authorization;
  }

  const pusherConfig = echo.connector?.pusher?.config;
  if (pusherConfig) {
    pusherConfig.auth = pusherConfig.auth ?? {};
    pusherConfig.auth.headers = pusherConfig.auth.headers ?? {};
    pusherConfig.auth.headers.Authorization = authorization;
  }
};

echo.connector.pusher.connection.bind("connected", () => {
  console.log("Velora Reverb connected!");
});

echo.connector.pusher.connection.bind("error", (error) => {
  console.error("Reverb connection error:", error);
});


export default echo;
