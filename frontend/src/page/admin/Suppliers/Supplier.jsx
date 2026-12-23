import { useCallback, useEffect, useState } from "react";
import { useAlert } from "../../../UI/AlertModel.jsx";
import {
  createSupplier,
  deleteSupplier,
  getSupplier,
  updateSupplier,
} from "../../../service/supplierService.js";

import {
  Plus,
  Search,
  RefreshCw,
  Pencil,
  Trash2,
  X,
  Users,
  UserCheck,
  UserX,
  ChevronLeft,
  ChevronRight,
  Mail,
  Phone,
  MapPin,
  Building2,
  User,
} from "lucide-react";
import { DotsRing } from "../../../components/dots-ring.jsx";

const Supplier = () => {
  const alert = useAlert();
  const emptyForm = {
    name: "",
    contact_name: "",
    email: "",
    phone: "",
    address: "",
    is_active: true,
  };

  const [suppliers, setSuppliers] = useState([]);
  const [pagination, setPagination] = useState({
    currentPage: 1,
    last_page: 1,
    total: 0,
    from: 0,
    to: 0,
  });
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [loading, setLoading] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);

  const loadSupplier = useCallback(async () => {
    setLoading(true);

    try {
      const response = await getSupplier({
        page,
        search,
        status: status === "all" ? undefined : status,
      });

      const body = response?.data ?? response;
      const rows = Array.isArray(body?.data)
        ? body.data
        : Array.isArray(body)
          ? body
          : [];

      setSuppliers(rows);

      setPagination({
        currentPage: body?.current_page ?? page,
        last_page: body?.last_page ?? 1,
        total: body?.total ?? rows.length,
        from: body?.from ?? (rows.length ? 1 : 0),
        to: body?.to ?? rows.length,
      });
    } catch (error) {
      console.log(error);

      alert.error({
        title: "Could not load supplier",
        message: "Please try again.",
      });
    } finally {
      setLoading(false);
    }
  }, [alert, page, search, status]);

  useEffect(() => {
    loadSupplier();
  }, [loadSupplier]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setPage(1);
      setSearch(searchInput.trim());
    }, 400);

    return () => clearTimeout(timer);
  }, [searchInput]);

  const changeStatus = (value) => {
    setStatus(value);
    setPage(1);
  };

  const openAdd = () => {
    setEditing(null);
    setForm({
      ...emptyForm,
    });

    setModalOpen(true);
  };

  const openEdit = (item) => {
    setEditing(item);
    setForm({
      name: item.name ?? "",
      contact_name: item.contact_name ?? "",
      email: item.email ?? "",
      phone: item.phone ?? "",
      address: item.address ?? "",
      is_active: Boolean(item.is_active),
    });

    setModalOpen(true);
  };

  const updateField = (event) => {
    const { name, value, type, checked } = event.target;

    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSave = async (event) => {
    event.preventDefault();

    setSaving(true);

    try {
      if (editing) {
        await updateSupplier(editing.id, form);
      } else {
        await createSupplier(form);
      }

      setModalOpen(false);

      await alert.success({
        title: editing ? "Supplier Updated!" : "Supplier Created!",
        message: editing
          ? "Supplier updated successfully."
          : "New supplier added successfully.",
        duration: 1800,
      });

      await loadSupplier();
    } catch (error) {
      console.log(error);

      alert.error({
        title: "Not saved",
        message:
          error?.response?.data?.message ??
          error.message ??
          "Please try again.",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (item) => {
    const confirmed = await alert.confirm({
      title: "Are you sure you want to delete this supplier?",
      message: "This supplier will be permanently deleted.",
      detail: item.name,
      confirmText: "Yes, delete",
    });

    if (!confirmed) return;

    try {
      await deleteSupplier(item.id);

      await alert.success({
        title: "Supplier Deleted!",
        message: "Supplier has been deleted successfully.",
        duration: 2000,
      });

      await loadSupplier();
    } catch (error) {
      console.log(error);

      alert.error({
        title: "Delete Failed!",
        message: error?.response?.data?.message ?? "Something went wrong.",
      });
    }
  };

  const activeOnPage = suppliers.filter((item) =>
    Boolean(item.is_active),
  ).length;
  const inactiveOnPage = suppliers.length - activeOnPage;

  const cards = [
    {
      label: "Total suppliers",
      value: pagination.total,
      icon: Users,
      iconClass: "bg-violet-50 text-violet-700",
      caption: "Across all pages",
    },
    {
      label: "Active on this page",
      value: activeOnPage,
      icon: UserCheck,
      iconClass: "bg-emerald-50 text-emerald-700",
      caption: "Currently displayed",
    },
    {
      label: "Inactive on this page",
      value: inactiveOnPage,
      icon: UserX,
      iconClass: "bg-amber-50 text-amber-700",
      caption: "Currently displayed",
    },
  ];

  /* ---------------- UI helpers (appearance only) ---------------- */

  const statusTabs = [
    { value: "all", label: "All" },
    { value: "active", label: "Active" },
    { value: "inactive", label: "Inactive" },
  ];

  const inputClass =
    "w-full rounded-xl border border-slate-200 bg-slate-50/60 py-2.5 pl-10 pr-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 hover:border-slate-300 focus:border-violet-500 focus:bg-white focus:ring-4 focus:ring-violet-100";

  const avatar = (item, size = "h-11 w-11") => (
    <div
      className={`flex ${size} shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-violet-100 to-violet-50 text-sm font-semibold text-violet-700 ring-1 ring-violet-200/70`}
    >
      {item.name?.slice(0, 2).toUpperCase()}
    </div>
  );

  const statusBadge = (active) => (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${
        active
          ? "bg-emerald-50 text-emerald-700 ring-emerald-200"
          : "bg-amber-50 text-amber-700 ring-amber-200"
      }`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${active ? "bg-emerald-500" : "bg-amber-500"}`}
      />
      {active ? "Active" : "Inactive"}
    </span>
  );

  const actions = (item) => (
    <div className="flex items-center gap-1">
      <button
        type="button"
        aria-label={`Edit ${item.name}`}
        onClick={() => openEdit(item)}
        className="rounded-lg p-2 text-slate-500 transition hover:bg-violet-50 hover:text-violet-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-300"
      >
        <Pencil size={16} />
      </button>
      <button
        type="button"
        aria-label={`Delete ${item.name}`}
        onClick={() => handleDelete(item)}
        className="rounded-lg p-2 text-slate-500 transition hover:bg-red-50 hover:text-red-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-200"
      >
        <Trash2 size={16} />
      </button>
    </div>
  );

  return (
    <div className="min-h-screen min-w-0 w-full bg-[#f6f7fb] p-4 text-slate-900 sm:p-6 xl:p-8">
      <div className="mx-auto max-w-7xl space-y-6">
        {/* Header */}
        <header className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="mb-2 text-sm font-medium text-violet-600">
              Inventory / Partners
            </p>
            <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
              Suppliers
            </h1>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-slate-500">
              Manage your fashion suppliers and their contact details.
            </p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={loadSupplier}
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium shadow-sm transition hover:border-slate-300 hover:bg-slate-50 disabled:opacity-50"
            >
              <RefreshCw size={16} className={loading ? "animate-spin" : ""} />{" "}
              Refresh
            </button>
            <button
              onClick={openAdd}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-950 px-4 py-2.5 text-sm font-medium text-white shadow-lg shadow-slate-950/10 transition hover:bg-violet-700 hover:shadow-violet-700/25"
            >
              <Plus size={17} /> Add Supplier
            </button>
          </div>
        </header>

        {/* Stats */}
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {cards.map(({ label, value, icon: Icon, iconClass, caption }) => (
            <div
              key={label}
              className="group relative overflow-hidden rounded-3xl border border-white bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04),0_8px_24px_-12px_rgba(15,23,42,0.08)] ring-1 ring-slate-100"
            >
              <div className="flex items-center gap-4">
                <span className={`rounded-2xl p-3 ${iconClass}`}>
                  <Icon size={22} />
                </span>
                <div className="min-w-0">
                  <p className="text-sm text-slate-500">{label}</p>
                  <p className="text-3xl font-semibold tracking-tight">
                    {value}
                  </p>
                </div>
              </div>
              <p className="mt-4 border-t border-slate-100 pt-3 text-xs text-slate-400">
                {caption}
              </p>
            </div>
          ))}
        </section>

        {/* Directory */}
        <section className="overflow-hidden rounded-3xl bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04),0_8px_24px_-12px_rgba(15,23,42,0.08)] ring-1 ring-slate-100">
          {/* Toolbar */}
          <div className="flex flex-col gap-4 p-4 sm:p-6 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2 className="text-lg font-semibold tracking-tight">
                All Suppliers
              </h2>
              <p className="text-sm text-slate-500">Your supplier directory</p>
            </div>
            <div className="flex w-full flex-col gap-3 sm:flex-row sm:items-center lg:w-auto">
              <label className="relative flex-1 lg:w-80">
                <Search
                  size={16}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder="Search suppliers..."
                  className={inputClass}
                />
              </label>
              <div
                role="group"
                aria-label="Filter by status"
                className="inline-flex rounded-xl bg-slate-100 p-1"
              >
                {statusTabs.map((tab) => (
                  <button
                    key={tab.value}
                    type="button"
                    onClick={() => changeStatus(tab.value)}
                    aria-pressed={status === tab.value}
                    className={`flex-1 rounded-lg px-3.5 py-1.5 text-sm font-medium transition sm:flex-none ${
                      status === tab.value
                        ? "bg-white text-slate-900 shadow-sm"
                        : "text-slate-500 hover:text-slate-800"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {loading ? (
            <div className="flex min-h-72 flex-col items-center justify-center gap-3 border-t border-slate-100 text-sm text-slate-500">
              <DotsRing className="size-9 text-violet-600" />
              <span>Loading suppliers...</span>
            </div>
          ) : suppliers.length === 0 ? (
            <div className="flex min-h-72 flex-col items-center justify-center gap-3 border-t border-slate-100 px-4 text-center">
              <span className="rounded-2xl bg-violet-50 p-4 text-violet-600">
                <Users size={28} />
              </span>
              <p className="text-base font-semibold">No suppliers found</p>
              <p className="max-w-xs text-sm text-slate-500">
                Try another search or add your first supplier.
              </p>
            </div>
          ) : (
            <>
              {/* Desktop table */}
              <div className="hidden overflow-x-auto border-t border-slate-100 lg:block">
                <table className="w-full min-w-[850px] text-left text-sm">
                  <thead className="bg-slate-50/80 text-xs font-medium text-slate-500">
                    <tr>
                      {[
                        "Supplier",
                        "Contact person",
                        "Email",
                        "Phone",
                        "Address",
                        "Status",
                        "Actions",
                      ].map((h) => (
                        <th key={h} className="px-6 py-3.5 font-medium">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {suppliers.map((item) => (
                      <tr
                        key={item.id}
                        className="group transition hover:bg-violet-50/40"
                      >
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3.5">
                            {avatar(item)}
                            <div className="min-w-0">
                              <p className="font-semibold text-slate-900">
                                {item.name}
                              </p>
                              <p className="text-xs text-slate-400">
                                #{item.id}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-slate-700">
                          {item.contact_name || (
                            <span className="text-slate-300">—</span>
                          )}
                        </td>
                        <td className="px-6 py-4 text-slate-600">
                          {item.email || (
                            <span className="text-slate-300">—</span>
                          )}
                        </td>
                        <td className="whitespace-nowrap px-6 py-4 text-slate-600">
                          {item.phone || (
                            <span className="text-slate-300">—</span>
                          )}
                        </td>
                        <td
                          className="max-w-48 truncate px-6 py-4 text-slate-600"
                          title={item.address || ""}
                        >
                          {item.address || (
                            <span className="text-slate-300">—</span>
                          )}
                        </td>
                        <td className="px-6 py-4">
                          {statusBadge(Boolean(item.is_active))}
                        </td>
                        <td className="px-6 py-4">{actions(item)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile cards */}
              <div className="space-y-3 border-t border-slate-100 bg-slate-50/50 p-3 sm:p-4 lg:hidden">
                {suppliers.map((item) => (
                  <article
                    key={item.id}
                    className="space-y-4 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-100"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-3">
                        {avatar(item)}
                        <div className="min-w-0">
                          <h3 className="truncate font-semibold">
                            {item.name}
                          </h3>
                          <p className="text-xs text-slate-400">#{item.id}</p>
                        </div>
                      </div>
                      {statusBadge(Boolean(item.is_active))}
                    </div>
                    <div className="space-y-2.5 break-words text-sm text-slate-600">
                      <p className="flex items-start gap-2.5">
                        <User
                          size={15}
                          className="mt-0.5 shrink-0 text-slate-400"
                        />
                        {item.contact_name || "No contact person"}
                      </p>
                      <p className="flex items-start gap-2.5">
                        <Mail
                          size={15}
                          className="mt-0.5 shrink-0 text-slate-400"
                        />
                        {item.email || "—"}
                      </p>
                      <p className="flex items-start gap-2.5">
                        <Phone
                          size={15}
                          className="mt-0.5 shrink-0 text-slate-400"
                        />
                        {item.phone || "—"}
                      </p>
                      <p className="flex items-start gap-2.5">
                        <MapPin
                          size={15}
                          className="mt-0.5 shrink-0 text-slate-400"
                        />
                        {item.address || "—"}
                      </p>
                    </div>
                    <div className="flex justify-end border-t border-slate-100 pt-2">
                      {actions(item)}
                    </div>
                  </article>
                ))}
              </div>
            </>
          )}

          {/* Pagination */}
          <footer className="flex flex-col gap-3 border-t border-slate-100 p-4 text-sm text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <p>
              Showing{" "}
              <span className="font-medium text-slate-900">
                {pagination.from}–{pagination.to}
              </span>{" "}
              of{" "}
              <span className="font-medium text-slate-900">
                {pagination.total}
              </span>{" "}
              suppliers
            </p>
            <div className="flex items-center gap-2">
              <button
                disabled={loading || page <= 1}
                onClick={() => setPage((p) => p - 1)}
                className="rounded-xl border border-slate-200 bg-white p-2 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                aria-label="Previous page"
              >
                <ChevronLeft size={17} />
              </button>
              <span className="rounded-xl bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-700">
                Page {pagination.currentPage} of {pagination.last_page}
              </span>
              <button
                disabled={loading || page >= pagination.last_page}
                onClick={() => setPage((p) => p + 1)}
                className="rounded-xl border border-slate-200 bg-white p-2 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                aria-label="Next page"
              >
                <ChevronRight size={17} />
              </button>
            </div>
          </footer>
        </section>
      </div>

      {/* Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/50 p-0 backdrop-blur-sm sm:items-center sm:p-6"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget && !saving) setModalOpen(false);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="supplier-modal-title"
            className="max-h-[92dvh] w-full max-w-xl overflow-y-auto rounded-t-3xl bg-white shadow-2xl ring-1 ring-slate-100 sm:rounded-3xl"
          >
            <div className="flex items-start justify-between gap-4 border-b border-slate-100 p-5 sm:p-7">
              <div className="flex items-center gap-4">
                <span className="rounded-2xl bg-violet-50 p-3 text-violet-700">
                  <Building2 size={22} />
                </span>
                <div>
                  <h2
                    id="supplier-modal-title"
                    className="text-xl font-semibold tracking-tight"
                  >
                    {editing ? "Edit Supplier" : "Add Supplier"}
                  </h2>
                  <p className="mt-0.5 text-sm text-slate-500">
                    Enter your supplier information below.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                disabled={saving}
                aria-label="Close"
                className="rounded-xl p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
              >
                <X size={19} />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-5 p-5 sm:p-7">
              <div className="grid gap-4 sm:grid-cols-2">
                {[
                  {
                    name: "name",
                    label: "Supplier name",
                    required: true,
                    icon: Building2,
                  },
                  { name: "contact_name", label: "Contact person", icon: User },
                  { name: "email", label: "Email", type: "email", icon: Mail },
                  { name: "phone", label: "Phone", type: "tel", icon: Phone },
                ].map((field) => (
                  <label
                    key={field.name}
                    className="block text-sm font-medium text-slate-700"
                  >
                    {field.label}
                    {field.required && " *"}
                    <span className="relative mt-1.5 block">
                      <field.icon
                        size={16}
                        className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                      />
                      <input
                        name={field.name}
                        type={field.type || "text"}
                        required={field.required}
                        value={form[field.name]}
                        onChange={updateField}
                        className={inputClass}
                      />
                    </span>
                  </label>
                ))}
              </div>

              <label className="block text-sm font-medium text-slate-700">
                Address
                <span className="relative mt-1.5 block">
                  <MapPin
                    size={16}
                    className="absolute left-3.5 top-3.5 text-slate-400"
                  />
                  <textarea
                    name="address"
                    value={form.address}
                    onChange={updateField}
                    rows={3}
                    className={`${inputClass} resize-y`}
                  />
                </span>
              </label>

              <label className="flex cursor-pointer items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-slate-50/60 p-4 transition hover:border-slate-300">
                <span>
                  <span className="block text-sm font-medium text-slate-800">
                    Active supplier
                  </span>
                  <span className="block text-xs text-slate-500">
                    Inactive suppliers stay in your directory.
                  </span>
                </span>
                <span className="relative inline-flex shrink-0">
                  <input
                    name="is_active"
                    type="checkbox"
                    checked={form.is_active}
                    onChange={updateField}
                    className="peer sr-only"
                  />
                  <span className="h-6 w-11 rounded-full bg-slate-300 transition peer-checked:bg-violet-600 peer-focus-visible:ring-4 peer-focus-visible:ring-violet-100" />
                  <span className="absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow transition peer-checked:translate-x-5" />
                </span>
              </label>

              <div className="flex flex-col-reverse gap-2 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  disabled={saving}
                  className="rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-medium transition hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-slate-950 px-6 py-2.5 text-sm font-medium text-white shadow-lg shadow-slate-950/10 transition hover:bg-violet-700 disabled:opacity-50"
                >
                  {saving
                    ? "Saving..."
                    : editing
                      ? "Save Changes"
                      : "Add Supplier"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Supplier;
