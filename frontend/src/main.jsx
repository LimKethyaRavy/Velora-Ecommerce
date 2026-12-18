import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.jsx";
import AuthProvider from "./feature/context/AuthContext.jsx";
import { AlertProvider } from "./UI/AlertModel.jsx";
import { CartProvider } from "./feature/context/CartContext";
import { WishlistProvider } from "./feature/context/WishlistContext";
import { CategoryProvider } from "./feature/context/CategoryContext";
import "./service/echo/echo";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <AuthProvider>
      <CartProvider>
        <WishlistProvider>
          <CategoryProvider>
            <AlertProvider>
              <App />
            </AlertProvider>
          </CategoryProvider>
        </WishlistProvider>
      </CartProvider>
    </AuthProvider>
  </StrictMode>,
);
