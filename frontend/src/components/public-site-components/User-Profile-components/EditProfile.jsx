
import React from "react";
import {
  Camera,
  UserRound,
  Mail,
  Phone,
  Users,
  ArrowLeft,
  Save,
} from "lucide-react";

const EditProfile = ({ user }) => {
  return (
    <div className="w-full space-y-8">

      {/* Page Header */}
      <div>
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.25em] text-gray-400">
          Account Settings
        </p>

        <h1 className="text-3xl font-semibold tracking-tight text-black md:text-4xl">
          Edit Profile
        </h1>

        <p className="mt-3 text-sm text-gray-500">
          Update your personal information and profile details.
        </p>
      </div>

      {/* Profile Photo */}
      <div className="border border-gray-200 bg-white p-6 md:p-8">
        <h2 className="mb-6 text-lg font-semibold text-black">
          Profile Photo
        </h2>

        <div className="flex flex-col items-start gap-5 sm:flex-row sm:items-center">

          <div className="relative">
            {user?.avatar ? (
              <img
                src={user.avatar}
                alt="Profile"
                className="h-24 w-24 rounded-full object-cover"
              />
            ) : (
              <div className="flex h-24 w-24 items-center justify-center rounded-full bg-black text-2xl font-semibold text-white">
                {(user?.name || "Guest")
                  .split(" ")
                  .map((name) => name[0])
                  .join("")
                  .slice(0, 2)
                  .toUpperCase()}
              </div>
            )}

            <div className="absolute bottom-0 right-0 rounded-full border-2 border-white bg-black p-2 text-white">
              <Camera size={15} />
            </div>
          </div>

          <div>
            <h3 className="font-medium text-black">
              Upload a new photo
            </h3>

            <p className="mt-1 text-sm text-gray-500">
              JPG or PNG. Recommended size 500 × 500px.
            </p>

            <button
              type="button"
              className="mt-4 border border-black px-5 py-2.5 text-sm font-medium text-black transition hover:bg-black hover:text-white"
            >
              Choose Photo
            </button>
          </div>
        </div>
      </div>

      <div className="border border-gray-200 bg-white p-6 md:p-8">

        <div className="mb-7">
          <h2 className="text-lg font-semibold text-black">
            Personal Information
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Manage your basic personal details.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">

   
          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Full Name
            </label>

            <div className="flex items-center border border-gray-200 px-4 transition focus-within:border-black">
              <UserRound size={17} className="text-gray-400" />

              <input
                type="text"
                defaultValue={user?.name || ""}
                placeholder="Enter your full name"
                className="w-full bg-transparent px-3 py-3.5 text-sm text-black outline-none placeholder:text-gray-400"
              />
            </div>
          </div>

       
          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Email Address
            </label>

            <div className="flex items-center border border-gray-200 px-4 transition focus-within:border-black">
              <Mail size={17} className="text-gray-400" />

              <input
                type="email"
                defaultValue={user?.email || ""}
                placeholder="Enter your email"
                className="w-full bg-transparent px-3 py-3.5 text-sm text-black outline-none placeholder:text-gray-400"
              />
            </div>
          </div>

      
          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Phone Number
            </label>

            <div className="flex items-center border border-gray-200 px-4 transition focus-within:border-black">
              <Phone size={17} className="text-gray-400" />

              <input
                type="tel"
                defaultValue={user?.phone || ""}
                placeholder="Enter your phone number"
                className="w-full bg-transparent px-3 py-3.5 text-sm text-black outline-none placeholder:text-gray-400"
              />
            </div>
          </div>

       
          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Gender
            </label>

            <div className="flex items-center border border-gray-200 px-4 transition focus-within:border-black">
              <Users size={17} className="text-gray-400" />

              <select
                defaultValue={user?.gender || ""}
                className="w-full bg-white px-3 py-3.5 text-sm text-black outline-none"
              >
                <option value="" disabled>Select gender</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
            </div>
          </div>

        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-col-reverse justify-end gap-3 sm:flex-row">

        <button
          type="button"
          className="flex items-center justify-center gap-2 border border-gray-300 px-6 py-3 text-sm font-medium text-gray-700 transition hover:border-black hover:text-black"
        >
          <ArrowLeft size={16} />
          Cancel
        </button>

        <button
          type="button"
          className="flex items-center justify-center gap-2 bg-black px-6 py-3 text-sm font-medium text-white transition hover:bg-gray-800"
        >
          <Save size={16} />
          Save Changes
        </button>

      </div>

    </div>
  );
};

export default EditProfile;
