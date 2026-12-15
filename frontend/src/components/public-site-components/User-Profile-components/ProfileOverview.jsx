import React from "react";
import {
  UserRound,
  Mail,
  Phone,
  MapPin,
  ArrowUpRight,
  Package,
  Heart,
  ShieldCheck,
} from "lucide-react";
import { Link } from "react-router-dom";

const ProfileOverview = ({ user, onEditProfile }) => {
  const userName = user?.name || "Guest";
  const userEmail = user?.email || "No email provided";
  const userAvatar = user?.avatar;

  const initials = userName
    .split(" ")
    .map((name) => name[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
  return (
    <div className="min-w-0">
      <div className="w-full max-w-none space-y-10">
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.25em] text-gray-400">
            Account Dashboard
          </p>
          <h1 className="break-words text-2xl font-semibold tracking-tight text-black sm:text-3xl md:text-4xl">
            Welcome back, {userName}
          </h1>
          <p className="mt-3 text-sm text-gray-500">
            Manage your personal information and account preferences.
          </p>
        </div>

        <div className="flex flex-col justify-between gap-5 border border-gray-200 bg-white p-4 sm:p-6 md:flex-row md:items-center md:gap-6 md:p-8">
          <div className="flex min-w-0 items-center gap-3 sm:gap-5">
            {userAvatar ? (
              <img
                src={userAvatar}
                alt={userName}
                className="h-14 w-14 shrink-0 rounded-full object-cover sm:h-20 sm:w-20"
              />
            ) : (
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-black text-base font-semibold text-white sm:h-20 sm:w-20 sm:text-xl">
                {initials}
              </div>
            )}

            <div className="min-w-0">
              <h2 className="truncate text-base font-semibold text-black sm:text-xl">
                {userName}
              </h2>
              <p className="mt-1 break-all text-xs text-gray-500 sm:text-sm">
                {userEmail}
              </p>
              <div className="mt-3 flex items-center gap-2 text-xs text-green-700">
                <ShieldCheck size={15} />
                Account Member
              </div>
            </div>
          </div>

          <button
            onClick={onEditProfile}
            className="flex w-full shrink-0 items-center justify-center gap-2 border border-black px-5 py-3 text-sm font-medium text-black transition hover:bg-black hover:text-white md:w-auto"
          >
            Edit Profile
            <ArrowUpRight size={16} />
          </button>
        </div>

        <div>
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h4 className="text-xl font-semibold text-black">
                Personal Information
              </h4>
              <p className="mt-1 text-sm text-gray-500">
                Your basic account details.
              </p>
            </div>

            <UserRound size={21} className="text-gray-400" />
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="border border-gray-200 p-5">
              <div className="mb-3 flex items-center gap-3 text-gray-400">
                <UserRound size={17} />
                <span className="text-xs uppercase tracking-wider">
                  Full Name
                </span>
              </div>
              <p className="font-medium text-black">{userName}</p>
            </div>

            <div className="border border-gray-200 p-5">
              <div className="mb-3 flex items-center gap-3 text-gray-400">
                <Mail size={17} />
                <span className="text-xs uppercase tracking-wider">
                  Email Address
                </span>
              </div>
              <p className="break-all font-medium text-black">{userEmail}</p>
            </div>

            <div className="border border-gray-200 p-5">
              <div className="mb-3 flex items-center gap-3 text-gray-400">
                <Phone size={17} />
                <span className="text-xs uppercase tracking-wider">
                  Phone Number
                </span>
              </div>
              <p className="font-medium text-black">
                {user?.phone_number || "Not provided"}
              </p>
            </div>

            <div className="border border-gray-200 p-5">
              <div className="mb-3 flex items-center gap-3 text-gray-400">
                <MapPin size={17} />
                <span className="text-xs uppercase tracking-wider">Gender</span>
              </div>
              <p className="font-medium capitalize text-black">
                {user?.gender || "Not provided"}
              </p>
            </div>
          </div>
        </div>

        <div>
          <h2 className="mb-5 text-xl font-semibold text-black">
            Quick Access
          </h2>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="group flex cursor-pointer items-center justify-between border border-gray-200 p-6 transition hover:border-black">
              <div className="flex items-center gap-4">
                <Package size={23} strokeWidth={1.5} />
                <div>
                  <h6 className="font-medium text-black">My Orders</h6>
                  <p className="mt-1 text-xs text-gray-500">
                    Track your purchases
                  </p>
                </div>
              </div>
              <ArrowUpRight
                size={18}
                className="transition group-hover:-translate-y-1 group-hover:translate-x-1"
              />
            </div>

              <Link
                to="/wishlist"
                className="group flex items-center justify-between border border-gray-200 p-6 transition hover:border-black"
              >
                <div className="flex items-center gap-4">
                  <Heart size={23} strokeWidth={1.5} />
                  <div>
                    <h3 className="font-medium text-black">My Wishlist</h3>
                    <p className="mt-1 text-xs text-gray-500">
                      Your saved favorites
                    </p>
                  </div>
                </div>
                <ArrowUpRight
                  size={18}
                  className="transition group-hover:-translate-y-1 group-hover:translate-x-1"
                />
              </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfileOverview;
