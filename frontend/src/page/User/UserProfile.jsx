import React, { useEffect, useState } from "react";
import { useAuth } from "@/feature/context/AuthContext";
import { useNavigate, useSearchParams } from "react-router-dom";
import ProfileSidebar from "@/components/public-site-components/User-Profile-components/ProfileSidebar";
import ProfileOverview from "@/components/public-site-components/User-Profile-components/ProfileOverview";
import OrderHistory from "@/components/public-site-components/User-Profile-components/OrderHistory";
const UserProfile = () => {
  const { user, isAuthenticate, logoutPublic } = useAuth();
  const naviagte = useNavigate();
  const [searchParams] = useSearchParams();
  const initialSection = searchParams.get("section");
  const [activeSection, setActiveSection] = useState(
    ["overview", "orders", "addresses", "security"].includes(initialSection)
      ? initialSection
      : "overview",
  );

  useEffect(() => {
    const section = searchParams.get("section");

    if (["overview", "orders", "addresses", "security"].includes(section)) {
      setActiveSection(section);
    }
  }, [searchParams]);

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
    naviagte("/login", { replace: true });
  };
  return (
    <div className="min-h-screen bg-white">
      <div className="w-full">
        <div className="flex flex-col lg:min-h-[calc(100vh-1px)] lg:flex-row">
          <ProfileSidebar
            activeSection={activeSection}
            onSectionChange={setActiveSection}
            onLogout={handleLogout}
          />

          <main className="min-w-0 flex-1 p-6 md:p-10 lg:p-12">
            {activeSection === "overview" && (
              <ProfileOverview
                user={user}
                onEditProfile={() => setActiveSection("personal")}
              />
            )}
            {activeSection === "personal" && (
              <h1 className="text-2xl font-semibold sm:text-3xl">
                Personal Information
              </h1>
            )}
            {activeSection === "orders" && <OrderHistory />}
            {activeSection === "addresses" && (
              <h1 className="text-2xl font-semibold sm:text-3xl">
                Address Book
              </h1>
            )}
            {activeSection === "security" && (
              <h1 className="text-2xl font-semibold sm:text-3xl">
                Account Security
              </h1>
            )}
          </main>
        </div>
      </div>
    </div>
  );
};

export default UserProfile;
