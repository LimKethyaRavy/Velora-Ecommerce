import React from "react";
import { Outlet } from "react-router-dom";

import AccouncementBar from "../components/shared/AccouncementBar.jsx";
import Navbar from "../components/shared/Navbar.jsx";
import Footer from "../components/FOOTER/Footer.jsx";

const PublicLayout = () => {
  return (
    <div className="min-h-screen bg-white text-neutral-900 flex flex-col">
      <AccouncementBar />

      <Navbar />

      <main className="flex-1">
        <Outlet />
      </main>

      <Footer />
    </div>
  );
};

export default PublicLayout;
