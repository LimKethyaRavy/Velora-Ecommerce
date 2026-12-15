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
  { id: "overview", label: "Personal Information", icon: UserRound },
  { id: "orders", label: "My Orders", icon: Package },
  { id: "addresses", label: "Address Book", icon: MapPin },
  { id: "security", label: "Account Security", icon: Lock },
];

const ProfileSidebar = ({ activeSection, onSectionChange, onLogout }) => {
  return (
    <aside className="w-full shrink-0 border-b border-gray-200 bg-white p-6 lg:w-64 lg:border-b-0 lg:border-r">
      <div className="mb-3 lg:mb-10">
        <h2 className="text-base font-semibold tracking-[0.2em] text-black lg:text-xl">
          MY ACCOUNT
        </h2>
        <p className="mt-1 text-xs text-gray-500 lg:mt-2 lg:text-sm">
          Manage your account
        </p>
      </div>

      <nav className="-mx-3 grid grid-cols-2 gap-2 px-3 pb-1 lg:mx-0 lg:flex lg:flex-col lg:space-y-2 lg:px-0 lg:pb-0">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeSection === item.id;

          return (
            <button
              key={item.id}
              onClick={() => onSectionChange(item.id)}
              className={`flex w-full shrink-0 items-center gap-2 whitespace-nowrap px-3 py-2.5 text-left text-xs transition-colors sm:px-4 lg:gap-3 lg:py-3 lg:text-sm ${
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
      <div className="mt-3 border-t border-gray-200 pt-3 lg:mt-12 lg:pt-6">
        <button
          onClick={onLogout}
          className="flex w-full items-center justify-center gap-2 px-3 py-2 text-xs text-red-600 transition-colors hover:bg-red-50 lg:justify-start lg:gap-3 lg:px-4 lg:py-3 lg:text-sm"
        >
          <LogOut size={18} strokeWidth={1.7} />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
};

export default ProfileSidebar;
