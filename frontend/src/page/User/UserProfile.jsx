import React, { useEffect, useState } from "react";
import { useAuth } from "@/feature/context/AuthContext";
import { useNavigate } from "react-router-dom";
import ProfileSidebar from "@/components/public-site-components/User-Profile-components/AccountSecurity";

const UserProfile = () => {
  const { user, isAuthenticate, logoutPublic } = useAuth();
  const naviagte = useNavigate();
  const [activeSection, setActiveSection] = useState("overview");

  

  useEffect(() => {
    if (!isAuthenticate) {
      naviagte("/login", { replace: true });
    }

    if (!isAuthenticate) {
      return null;
    }
  }, [isAuthenticate, naviagte]);

  const handleLogout = () => {
  logoutPublic();
  navigate("/login", { replace: true });
};
  return (
    <div>
      <div className="min-h-screen bg-white">
        <div className="mx-auto flex max-w-7xl">
          <ProfileSidebar
            activeSection={activeSection}
            onSectionChange={setActiveSection}
            onLogout={handleLogout}
          />

          <main className="flex-1 p-8">
            <h1 className="text-3xl font-semibold">
              {activeSection === "overview" && "Overview"}
              {activeSection === "personal" && "Personal Information"}
              {activeSection === "orders" && "My Orders"}
              {activeSection === "addresses" && "Address Book"}
              {activeSection === "security" && "Account Security"}
            </h1>

            <p className="mt-2 text-gray-500">Welcome back, {user?.name}.</p>
          </main>
        </div>
      </div>
    </div>
  );
};

export default UserProfile;
