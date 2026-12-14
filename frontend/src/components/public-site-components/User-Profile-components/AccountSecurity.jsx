
import React from "react";
import {
  LayoutDashboard,
  UserRound,
  Package,
  MapPin,
  Lock,
  LogOut,
} from "lucide-react";

const menuItems = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "personal", label: "Personal Information", icon: UserRound },
  { id: "orders", label: "My Orders", icon: Package },
  { id: "addresses", label: "Address Book", icon: MapPin },
  { id: "security", label: "Account Security", icon: Lock },
];

const ProfileSidebar = ({ activeSection, onSectionChange, onLogout }) => {
  return (
    <aside className="w-64 shrink-0 border-r border-gray-200 bg-white p-6">

      <div className="mb-10">
        <h2 className="text-xl font-semibold tracking-[0.2em] text-black">
          MY ACCOUNT
        </h2>
        <p className="mt-2 text-sm text-gray-500">
          Manage your account
        </p>
      </div>


      <nav className="space-y-2">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeSection === item.id;

          return (
            <button
              key={item.id}
              onClick={() => onSectionChange(item.id)}
              className={`flex w-full items-center gap-3 px-4 py-3 text-left text-sm transition-colors ${
                isActive
                  ? "bg-black text-white"
                  : "text-gray-600 hover:bg-gray-100 hover:text-black"
              }`}
            >
              <Icon size={18} strokeWidth={1.7} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Logout */}
      <div className="mt-12 border-t border-gray-200 pt-6">
        <button
          onClick={onLogout}
          className="flex w-full items-center gap-3 px-4 py-3 text-sm text-red-600 transition-colors hover:bg-red-50"
        >
          <LogOut size={18} strokeWidth={1.7} />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
};

export default ProfileSidebar;
