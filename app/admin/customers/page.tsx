// app/admin/customers/page.tsx
"use client";

import React, { useEffect, useMemo, useState } from "react";

type Customer = {
  id: number;
  name: string;
  phone: string;
  email?: string | null;
  apartment?: string | null;
  door?: string | null;
  instagram?: string | null;
  whatsappCommunity?: string | null;
  additional?: string | null;
  createdAt?: string;
};

const HEADER_BG = "bg-[#121146]";
const ACCENT = "#FED38D";

export default function CustomerRegistryPage() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // form state
  const emptyForm: Partial<Customer> = {
    name: "",
    phone: "",
    apartment: "",
    door: "",
    instagram: "",
    whatsappCommunity: "",
    additional: "",
    email: "",
  };

  const [form, setForm] = useState<Partial<Customer>>(emptyForm);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [query, setQuery] = useState("");
  const [showOnlyWithWhatsapp, setShowOnlyWithWhatsapp] = useState(false);

  // modal flags
  const [showForm, setShowForm] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);

  // fetch list
  const fetchCustomers = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/customers");
      if (!res.ok) throw new Error("Failed to load customers");
      const json = (await res.json()) as Customer[];
      setCustomers(json);
      // also persist a local fallback
      try {
        localStorage.setItem("customers_fallback", JSON.stringify(json));
      } catch {}
    } catch (e: any) {
      console.error(e);
      setError(e?.message ?? "Failed to fetch customers. Using local fallback.");
      // fallback to local
      try {
        const raw = localStorage.getItem("customers_fallback");
        if (raw) setCustomers(JSON.parse(raw));
      } catch {}
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  // filtered list
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return customers.filter((c) => {
      if (showOnlyWithWhatsapp && !c.whatsappCommunity) return false;
      if (!q) return true;
      return (
        (c.name || "").toLowerCase().includes(q) ||
        (c.phone || "").toLowerCase().includes(q) ||
        (c.instagram || "").toLowerCase().includes(q) ||
        (c.apartment || "").toLowerCase().includes(q)
      );
    });
  }, [customers, query, showOnlyWithWhatsapp]);

  // helpers
  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
    setShowForm(false);
  };

  const fillForEdit = (c: Customer) => {
    setForm({ ...c });
    setEditingId(c.id);
    setShowForm(true);
  };

  // client-side simple validation
  const validateForm = (f: Partial<Customer>) => {
    if (!f.name || !f.name.trim()) return "Name is required";
    if (!f.phone || !f.phone.trim()) return "Phone is required";
    // phone format check (basic)
    const phone = f.phone.trim();
    if (!/^[\d\+\-\s]{6,20}$/.test(phone)) return "Invalid phone";
    return null;
  };

  // create or update
  const handleSave = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const validation = validateForm(form);
      if (validation) {
        setError(validation);
        setSaving(false);
        return;
      }

      const payload = {
        name: form.name,
        phone: (form.phone || "").trim(),
        email: form.email || null,
        apartment: form.apartment || null,
        door: form.door || null,
        instagram: form.instagram || null,
        whatsappCommunity: form.whatsappCommunity || null,
        additional: form.additional || null,
      };

      if (editingId) {
        const res = await fetch(`/api/admin/customers/${editingId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (!res.ok) throw new Error("Failed to update customer");
      } else {
        const res = await fetch("/api/admin/customers", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (!res.ok) throw new Error("Failed to create customer");
      }

      await fetchCustomers();
      resetForm();
    } catch (e: any) {
      console.error(e);
      setError(e?.message ?? "Failed to save");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    setSaving(true);
    setError(null);
    try {
      const res = await fetch(`/api/admin/customers/${id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Delete failed");
      await fetchCustomers();
      setConfirmDeleteId(null);
    } catch (e: any) {
      console.error(e);
      setError(e?.message ?? "Delete failed");
    } finally {
      setSaving(false);
    }
  };

  const exportCSV = () => {
    const rows = [
      ["id", "name", "phone", "email", "apartment", "door", "instagram", "whatsappCommunity", "additional", "createdAt"],
      ...customers.map((c) => [
        c.id,
        c.name ?? "",
        c.phone ?? "",
        c.email ?? "",
        c.apartment ?? "",
        c.door ?? "",
        c.instagram ?? "",
        c.whatsappCommunity ?? "",
        (c.additional || "").replace(/\n/g, "\\n"),
        c.createdAt ?? "",
      ]),
    ];
    const csv = rows.map((r) => r.map((v) => `"${String(v || "")}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `customers_${new Date().toISOString().slice(0,10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen p-6 bg-[#F5F2F0] text-[#121146]">
      <header className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-semibold">Customer Registry</h1>
          <p className="text-sm text-gray-600">Manually add and manage customer contacts & fulfilment preferences.</p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              setForm(emptyForm);
              setEditingId(null);
              setShowForm((s) => !s);
            }}
            className="px-3 py-2 rounded-xl bg-[#121146] text-[#FED38D] hover:opacity-95"
          >
            {showForm ? "Close form" : "Add customer"}
          </button>

          <button
            onClick={exportCSV}
            className="px-3 py-2 rounded-xl border border-[#121146] text-[#121146] bg-white"
          >
            Export CSV
          </button>
        </div>
      </header>

      {/* SEARCH & FILTER */}
      <div className="flex gap-3 mb-4">
        <input
          placeholder="Search by name, phone, instagram, apartment…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="flex-1 px-3 py-2 rounded-xl border"
        />
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={showOnlyWithWhatsapp}
            onChange={(e) => setShowOnlyWithWhatsapp(e.target.checked)}
          />
          Only with WhatsApp
        </label>
      </div>

      {/* FORM */}
      {showForm && (
        <form onSubmit={handleSave} className="bg-white border rounded-2xl p-4 mb-4 shadow">
          <div className="grid md:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-medium mb-1">Name *</label>
              <input required value={form.name || ""} onChange={(e) => setForm((s) => ({ ...s, name: e.target.value }))} className="w-full px-3 py-2 border rounded" />
            </div>

            <div>
              <label className="block text-xs font-medium mb-1">Phone *</label>
              <input required value={form.phone || ""} onChange={(e) => setForm((s) => ({ ...s, phone: e.target.value }))} className="w-full px-3 py-2 border rounded" />
            </div>

            <div>
              <label className="block text-xs font-medium mb-1">Email</label>
              <input value={form.email || ""} onChange={(e) => setForm((s) => ({ ...s, email: e.target.value }))} className="w-full px-3 py-2 border rounded" />
            </div>

            <div>
              <label className="block text-xs font-medium mb-1">Apartment / Block</label>
              <input value={form.apartment || ""} onChange={(e) => setForm((s) => ({ ...s, apartment: e.target.value }))} className="w-full px-3 py-2 border rounded" />
            </div>

            <div>
              <label className="block text-xs font-medium mb-1">Door / Flat No</label>
              <input value={form.door || ""} onChange={(e) => setForm((s) => ({ ...s, door: e.target.value }))} className="w-full px-3 py-2 border rounded" />
            </div>

            <div>
              <label className="block text-xs font-medium mb-1">Instagram</label>
              <input value={form.instagram || ""} onChange={(e) => setForm((s) => ({ ...s, instagram: e.target.value }))} className="w-full px-3 py-2 border rounded" />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-medium mb-1">WhatsApp community / group</label>
              <input value={form.whatsappCommunity || ""} onChange={(e) => setForm((s) => ({ ...s, whatsappCommunity: e.target.value }))} className="w-full px-3 py-2 border rounded" placeholder="group link or yes/no" />
            </div>

            <div className="md:col-span-3">
              <label className="block text-xs font-medium mb-1">Additional info</label>
              <textarea value={form.additional || ""} onChange={(e) => setForm((s) => ({ ...s, additional: e.target.value }))} className="w-full px-3 py-2 border rounded" rows={3} />
            </div>
          </div>

          <div className="mt-3 flex items-center gap-2">
            <button type="submit" disabled={saving} className="px-4 py-2 rounded-xl bg-[#121146] text-[#FED38D]">
              {editingId ? (saving ? "Updating…" : "Update customer") : (saving ? "Saving…" : "Save customer")}
            </button>
            <button type="button" onClick={resetForm} className="px-3 py-2 rounded-xl border">Cancel</button>
            {error && <div className="text-sm text-red-600 ml-3">{error}</div>}
          </div>
        </form>
      )}

      {/* LIST */}
      <div className="space-y-3">
        {loading ? (
          <div className="p-4 bg-white border rounded">Loading…</div>
        ) : filtered.length === 0 ? (
          <div className="p-4 bg-white border rounded">No customers found.</div>
        ) : (
          filtered.map((c) => (
            <div key={c.id} className="bg-white border rounded p-3 shadow flex flex-col md:flex-row md:items-center md:justify-between gap-3">
              <div>
                <div className="font-semibold text-lg">{c.name}</div>
                <div className="text-sm text-gray-600">{c.phone} {c.email ? ` • ${c.email}` : ""}</div>
                <div className="text-xs text-gray-700 mt-1">
                  {c.apartment && <span>{c.apartment}{c.door ? ` • ${c.door}` : ""}</span>}
                  {c.instagram && <span> • IG: {c.instagram}</span>}
                  {c.whatsappCommunity && <span> • WA: {c.whatsappCommunity}</span>}
                </div>
                {c.additional && <div className="mt-2 text-sm text-gray-800">{c.additional}</div>}
              </div>

              <div className="flex gap-2 items-center">
                <button onClick={() => fillForEdit(c)} className="px-3 py-1 rounded bg-[#121146] text-[#FED38D]">Edit</button>
                <button onClick={() => setConfirmDeleteId(c.id)} className="px-3 py-1 rounded border text-red-600">Delete</button>
                <button onClick={() => navigator.clipboard?.writeText(JSON.stringify(c))} className="px-3 py-1 rounded border">Copy</button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* delete confirmation */}
      {confirmDeleteId && (
        <div className="fixed inset-0 z-50 grid place-items-center">
          <div className="absolute inset-0 bg-black/30" onClick={() => setConfirmDeleteId(null)} />
          <div className="bg-white p-4 rounded shadow z-10 max-w-md w-full">
            <div className="font-semibold mb-2">Delete customer?</div>
            <div className="text-sm text-gray-700 mb-4">This will permanently remove the customer from the registry.</div>
            <div className="flex gap-2 justify-end">
              <button className="px-3 py-1 rounded border" onClick={() => setConfirmDeleteId(null)}>Cancel</button>
              <button className="px-3 py-1 rounded bg-red-600 text-white" onClick={() => handleDelete(confirmDeleteId!)}>Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}