import { CalendarDays, Mail, ShieldCheck, UserRound } from "lucide-react";
import { useAuth } from "../../../feature/context/AuthContext";

const getInitials = (name = "") =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase() || "A";

const formatDate = (value) => {
  if (!value) return "Not provided";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "Not provided"
    : new Intl.DateTimeFormat("en-US", {
        month: "long",
        day: "numeric",
        year: "numeric",
      }).format(date);
};

const AdminProfile = () => {
  const { adminUser } = useAuth();
  const name = adminUser?.name || "Administrator";
  const fields = [
    { label: "Full name", value: name, icon: UserRound },
    { label: "Email address", value: adminUser?.email || "Not provided", icon: Mail },
    { label: "Account role", value: adminUser?.role || "Admin", icon: ShieldCheck },
    { label: "Member since", value: formatDate(adminUser?.created_at), icon: CalendarDays },
  ];

  return (
    <section className="mx-auto w-full max-w-5xl space-y-6">
      <header>
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gray-500">Account</p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-gray-950 sm:text-3xl">Admin profile</h1>
        <p className="mt-2 text-sm text-gray-600">Your administrator account details.</p>
      </header>

      <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
        <div className="bg-gray-950 px-6 py-8 text-white sm:px-8">
          <div className="flex items-center gap-5">
            {adminUser?.avatar ? (
              <img src={adminUser.avatar} alt={`${name} profile`} className="h-20 w-20 rounded-full border-2 border-white/70 object-cover" />
            ) : (
              <div className="flex h-20 w-20 items-center justify-center rounded-full border border-white/30 bg-white/10 text-2xl font-semibold" aria-label={`${name} initials`}>
                {getInitials(name)}
              </div>
            )}
            <div className="min-w-0">
              <h2 className="truncate text-xl font-semibold sm:text-2xl">{name}</h2>
              <p className="mt-1 truncate text-sm text-gray-300">{adminUser?.email || "Administrator account"}</p>
              <span className="mt-3 inline-flex rounded-full bg-white/10 px-3 py-1 text-xs font-medium capitalize text-white">
                {adminUser?.role || "Admin"}
              </span>
            </div>
          </div>
        </div>

        <div className="p-6 sm:p-8">
          <h3 className="text-sm font-semibold uppercase tracking-[0.16em] text-gray-500">Account information</h3>
          <dl className="mt-5 grid gap-4 sm:grid-cols-2">
            {fields.map(({ label, value, icon: Icon }) => (
              <div key={label} className="rounded-xl border border-gray-200 bg-gray-50/70 p-4">
                <dt className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-gray-500">
                  <Icon size={15} aria-hidden="true" /> {label}
                </dt>
                <dd className="mt-2 break-words text-sm font-medium text-gray-900">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
};

export default AdminProfile;
