import {
  Bell,
  Calendar,
  ChevronDown,
  ExternalLink,
  Menu,
  Search,
  User,
  X,
  CheckCheck,
  Trash2,
  ShoppingBag,
} from "lucide-react";

import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import { useAdminNotifications } from "@/feature/context/AdminNotificationContext";

const AdminNavbar = ({ isOpen, setIsOpen }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notificationOpen, setNotificationOpen] = useState(false);

  const navigate = useNavigate();

  const {
    notifications,
    unreadCount,
    markAsRead,
    markAllAsRead,
    clearNotifications,
  } = useAdminNotifications();

  const currentDate = new Intl.DateTimeFormat("en-US", {
    month: "short",
    date: "numeric",
    year: "numeric",
  })
    .format(new Date())
    .toLocaleUpperCase();

  // Toggle notification dropdown
  const handleNotificationToggle = () => {
    setNotificationOpen((prev) => !prev);
  };

  // Navigate to order details
  const handleViewOrder = (notification) => {
    markAsRead(notification.id);
    setNotificationOpen(false);

    navigate(`/admin/admin_order/${notification.order_id}`);
  };

  // Format notification time
  const formatNotificationTime = (date) => {
    return new Intl.DateTimeFormat("en-US", {
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(date));
  };

  // Notification dropdown UI
  const NotificationDropdown = () => (
    <div className="absolute right-0 top-full z-50 mt-3 w-80 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-xl sm:w-96">
      {/* Dropdown Header */}
      <div className="flex items-center justify-between border-b border-gray-100 px-4 py-3">
        <div>
          <h3 className="text-sm font-semibold text-gray-900">Notifications</h3>

          <p className="mt-0.5 text-xs text-gray-500">
            {unreadCount} unread notifications
          </p>
        </div>

        <button
          type="button"
          onClick={() => setNotificationOpen(false)}
          className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-700"
          aria-label="Close notifications"
        >
          <X size={17} />
        </button>
      </div>

      {/* Notification Actions */}
      {notifications.length > 0 && (
        <div className="flex items-center justify-between border-b border-gray-100 px-4 py-2">
          <button
            type="button"
            onClick={markAllAsRead}
            disabled={unreadCount === 0}
            className="flex items-center gap-1.5 text-xs font-medium text-gray-600 hover:text-black disabled:opacity-40"
          >
            <CheckCheck size={14} />
            Mark all as read
          </button>

          <button
            type="button"
            onClick={clearNotifications}
            className="flex items-center gap-1.5 text-xs font-medium text-red-500 hover:text-red-700"
          >
            <Trash2 size={14} />
            Clear all
          </button>
        </div>
      )}

      {/* Notification List */}
      <div className="max-h-96 overflow-y-auto">
        {notifications.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-5 py-10 text-center">
            <div className="mb-3 rounded-full bg-gray-100 p-3">
              <Bell size={22} className="text-gray-400" />
            </div>

            <p className="text-sm font-medium text-gray-700">
              No notifications yet
            </p>

            <p className="mt-1 text-xs text-gray-400">
              New order notifications will appear here.
            </p>
          </div>
        ) : (
          notifications.map((notification) => (
            <button
              key={notification.id}
              type="button"
              onClick={() => handleViewOrder(notification)}
              className={`flex w-full gap-3 border-b border-gray-100 px-4 py-4 text-left transition-colors hover:bg-gray-50 ${
                !notification.read ? "bg-blue-50/50" : "bg-white"
              }`}
            >
              <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gray-100">
                <ShoppingBag size={17} className="text-gray-700" />
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-semibold text-gray-900">
                    {notification.title}
                  </p>

                  {!notification.read && (
                    <span className="h-2 w-2 shrink-0 rounded-full bg-blue-600" />
                  )}
                </div>

                <p className="mt-1 text-xs text-gray-600">
                  {notification.message}
                </p>

                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <span className="text-xs font-semibold text-gray-800">
                    ${Number(notification.total_amount).toFixed(2)}
                  </span>

                  <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-medium capitalize text-amber-700">
                    {notification.payment_status}
                  </span>
                </div>

                <p className="mt-2 text-[10px] text-gray-400">
                  {formatNotificationTime(notification.created_at)}
                </p>
              </div>
            </button>
          ))
        )}
      </div>

      {/* Dropdown Footer */}
      {notifications.length > 0 && (
        <div className="border-t border-gray-100 px-4 py-3 text-center">
          <p className="text-xs text-gray-400">
            Showing {notifications.length} notifications
          </p>
        </div>
      )}
    </div>
  );

  return (
    <header className="sticky top-0 z-30 w-full border-b border-gray-200 bg-white px-4 py-3 font-sans lg:px-8">
      <div className="flex items-center justify-between gap-4">
        {/* Desktop Search */}
        <div className="hidden min-w-0 flex-1 items-center rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 transition-all focus-within:bg-white focus-within:ring-2 focus-within:ring-gray-200 lg:flex">
          <Search className="mr-2 h-4 w-4 shrink-0 text-gray-400" />

          <input
            type="text"
            placeholder="Search orders, products, customers"
            className="w-full bg-transparent text-sm text-gray-700 outline-none placeholder:text-gray-400"
          />
        </div>

        {/* Online Status */}
        <div className="hidden items-center gap-2 whitespace-nowrap rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-xs font-medium text-gray-700 lg:flex">
          <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" />
          Phnom Penh: Online
        </div>

        {/* Desktop Actions */}
        <div className="ml-auto hidden items-center gap-4 lg:flex">
          <button className="flex cursor-pointer items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs font-semibold text-gray-700 transition-colors hover:bg-gray-50">
            <Calendar className="h-4 w-4 text-gray-500" />
            <span>TODAY: {currentDate}</span>
            <ChevronDown className="ml-1 h-3.5 w-3.5 text-gray-400" />
          </button>

          {/* Desktop Notification Bell */}
          <div className="relative">
            <button
              type="button"
              onClick={handleNotificationToggle}
              className="relative rounded-lg p-2 text-gray-600 transition-colors hover:bg-gray-50 hover:text-black"
              aria-label={`Notifications, ${unreadCount} unread`}
              aria-expanded={notificationOpen}
            >
              <Bell className="h-5 w-5" />

              {unreadCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-bold text-white">
                  {unreadCount > 99 ? "99+" : unreadCount}
                </span>
              )}
            </button>

            {notificationOpen && <NotificationDropdown />}
          </div>

          <div className="h-5 w-px bg-gray-200" />

          <Link
            to="/home"
            className="flex items-center gap-1.5 rounded-lg border border-gray-300 px-3 py-2 text-xs font-bold uppercase tracking-wider text-gray-800 transition-colors hover:bg-gray-50"
          >
            Storefront
            <ExternalLink className="h-3.5 w-3.5 text-gray-500" />
          </Link>

          <button className="flex h-9 w-9 items-center justify-center rounded-full bg-black text-white transition-opacity hover:opacity-90">
            <User className="h-5 w-5" />
          </button>
        </div>

        {/* Mobile Actions */}
        <div className="flex w-full min-w-0 items-center gap-2 lg:hidden">
          <div className="flex min-w-0 flex-1 items-center rounded-lg border border-gray-200 bg-gray-50 px-3 py-1.5">
            <Search className="mr-2 h-4 w-4 shrink-0 text-gray-400" />

            <input
              type="text"
              placeholder="Search..."
              className="w-full bg-transparent text-sm text-gray-700 outline-none placeholder:text-gray-400"
            />
          </div>

          <button
            type="button"
            onClick={() => setIsOpen(!isOpen)}
            className="shrink-0 rounded-lg border border-gray-200 p-2 text-gray-700 hover:text-black"
            aria-label={isOpen ? "Close admin sidebar" : "Open admin sidebar"}
          >
            <Menu className="h-5 w-5" />
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="shrink-0 rounded-lg border border-gray-200 p-2 text-gray-700 hover:text-black"
            aria-label="Toggle mobile options"
          >
            <ChevronDown
              className={`h-5 w-5 transition-transform ${
                mobileMenuOpen ? "rotate-180" : ""
              }`}
            />
          </button>
        </div>
      </div>

      {/* Mobile Options */}
      {mobileMenuOpen && (
        <div
          id="admin-mobile-options"
          className="mt-3 flex flex-col gap-3 border-t border-gray-100 pt-3 lg:hidden"
        >
          <div className="flex items-center gap-2 rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-xs font-medium text-gray-700">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            Phnom Penh Hub: Online
          </div>

          <button className="flex items-center justify-between rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs font-semibold text-gray-700">
            <span className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-gray-500" />
              TODAY: {currentDate}
            </span>
            <ChevronDown className="h-3.5 w-3.5 text-gray-400" />
          </button>

          <div className="flex items-center justify-between pt-2">
            {/* Mobile Notification Bell */}
            <div className="relative">
              <button
                type="button"
                onClick={handleNotificationToggle}
                className="flex items-center gap-2 text-sm font-medium text-gray-700"
                aria-expanded={notificationOpen}
              >
                <span className="relative">
                  <Bell className="h-5 w-5" />

                  {unreadCount > 0 && (
                    <span className="absolute -right-1 -top-1 flex h-3.5 min-w-3.5 items-center justify-center rounded-full bg-red-600 px-1 text-[9px] font-bold text-white">
                      {unreadCount > 99 ? "99+" : unreadCount}
                    </span>
                  )}
                </span>
                Notifications
              </button>

              {notificationOpen && <NotificationDropdown />}
            </div>

            <Link
              to="/home"
              className="flex items-center gap-1.5 rounded-lg border border-gray-300 px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-gray-800"
            >
              Storefront
              <ExternalLink className="h-3.5 w-3.5 text-gray-500" />
            </Link>
          </div>
        </div>
      )}
    </header>
  );
};

export default AdminNavbar;
