"use client";

import { useEffect, useMemo, useState } from "react";

type Product = {
  id: number;
  name: string;
  slug?: string | null;
  basePrice: number;
  category?: string | null;
  isAvailable: boolean;
  isSignature?: boolean;
  isHidden?: boolean; // if you support hiding without deleting
};

type EditDraft = {
  name: string;
  basePrice: string; // keep as string in the form
  category: string;
  isAvailable: boolean;
  isSignature: boolean;
  isHidden: boolean;
};

export default function ManagementBoard() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [savingId, setSavingId] = useState<number | null>(null);
  const [creating, setCreating] = useState(false);
  const [search, setSearch] = useState("");
  const [drafts, setDrafts] = useState<Record<number, EditDraft>>({});
  const [newProduct, setNewProduct] = useState<EditDraft>({
    name: "",
    basePrice: "",
    category: "",
    isAvailable: true,
    isSignature: false,
    isHidden: false,
  });

  // -------------------------------------------------------------------------
  // Fetch products
  // -------------------------------------------------------------------------
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        const res = await fetch("/api/admin/products");
        if (!res.ok) {
          console.error("Failed to load products", res.status);
          return;
        }
        const data = (await res.json()) as Product[];
        setProducts(data);

        // init drafts
        const initial: Record<number, EditDraft> = {};
        data.forEach((p) => {
          initial[p.id] = {
            name: p.name,
            basePrice: String(p.basePrice ?? 0),
            category: p.category || "",
            isAvailable: p.isAvailable,
            isSignature: !!p.isSignature,
            isHidden: !!p.isHidden,
          };
        });
        setDrafts(initial);
      } catch (e) {
        console.error("Error loading products", e);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  const filteredProducts = useMemo(() => {
    if (!search.trim()) return products;
    const q = search.toLowerCase();
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        (p.category || "").toLowerCase().includes(q) ||
        String(p.id).includes(q)
    );
  }, [products, search]);

  const onDraftChange = (id: number, patch: Partial<EditDraft>) => {
    setDrafts((prev) => ({
      ...prev,
      [id]: { ...(prev[id] || {}), ...patch },
    }));
  };

  // -------------------------------------------------------------------------
  // Save an existing product
  // -------------------------------------------------------------------------
  const saveProduct = async (id: number) => {
    const draft = drafts[id];
    if (!draft) return;

    const priceNum = Number(draft.basePrice);
    if (Number.isNaN(priceNum) || priceNum < 0) {
      alert("Please enter a valid price");
      return;
    }

    try {
      setSavingId(id);
      const res = await fetch(`/api/admin/products/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: draft.name.trim(),
          basePrice: priceNum,
          category: draft.category.trim() || null,
          isAvailable: draft.isAvailable,
          isSignature: draft.isSignature,
          isHidden: draft.isHidden,
        }),
      });

      if (!res.ok) {
        const text = await res.text();
        console.error("Save product failed", { status: res.status, text });
        alert("Failed to save product");
        return;
      }

      const updated = (await res.json()) as Product;
      setProducts((prev) =>
        prev.map((p) => (p.id === id ? updated : p))
      );
      // sync draft
      onDraftChange(id, {
        name: updated.name,
        basePrice: String(updated.basePrice),
        category: updated.category || "",
        isAvailable: updated.isAvailable,
        isSignature: !!updated.isSignature,
        isHidden: !!updated.isHidden,
      });
    } catch (e) {
      console.error("Save product error", e);
    } finally {
      setSavingId(null);
    }
  };

  // -------------------------------------------------------------------------
  // Create new product
  // -------------------------------------------------------------------------
  const createProduct = async () => {
    const { name, basePrice, category, isAvailable, isSignature, isHidden } =
      newProduct;

    if (!name.trim()) {
      alert("Name is required");
      return;
    }
    const priceNum = Number(basePrice);
    if (Number.isNaN(priceNum) || priceNum < 0) {
      alert("Please enter a valid price");
      return;
    }

    try {
      setCreating(true);
      const res = await fetch("/api/admin/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          basePrice: priceNum,
          category: category.trim() || null,
          isAvailable,
          isSignature,
          isHidden,
        }),
      });

      if (!res.ok) {
        const text = await res.text();
        console.error("Create product failed", { status: res.status, text });
        alert("Failed to create product");
        return;
      }

      const created = (await res.json()) as Product;
      setProducts((prev) => [created, ...prev]);

      // init draft for this product
      setDrafts((prev) => ({
        [created.id]: {
          name: created.name,
          basePrice: String(created.basePrice),
          category: created.category || "",
          isAvailable: created.isAvailable,
          isSignature: !!created.isSignature,
          isHidden: !!created.isHidden,
        },
        ...prev,
      }));

      // reset form
      setNewProduct({
        name: "",
        basePrice: "",
        category: "",
        isAvailable: true,
        isSignature: false,
        isHidden: false,
      });
    } catch (e) {
      console.error("Create product error", e);
    } finally {
      setCreating(false);
    }
  };

  // -------------------------------------------------------------------------
  // UI
  // -------------------------------------------------------------------------
  return (
    <div className="min-h-screen bg-[#240007] text-white px-4 py-6 md:px-8">
      <header className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl md:text-3xl font-semibold">
            Brulée Menu Management
          </h1>
          <p className="text-sm text-neutral-300">
            Add, edit and toggle availability of products.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, id or category…"
            className="bg-[#3b0711] border border-[#5b101f] rounded-full px-4 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-rose-400"
          />
          {loading && (
            <span className="text-xs text-neutral-400">Loading…</span>
          )}
        </div>
      </header>

      {/* New product form */}
      <section className="mb-8 border border-[#5b101f] bg-[#34030d] rounded-xl p-4 space-y-3">
        <h2 className="text-sm font-semibold mb-1">Create new product</h2>
        <div className="flex flex-col md:flex-row gap-3 md:items-end">
          <div className="flex-1 space-y-2">
            <div>
              <label className="block text-xs text-neutral-300 mb-1">
                Name
              </label>
              <input
                value={newProduct.name}
                onChange={(e) =>
                  setNewProduct((p) => ({ ...p, name: e.target.value }))
                }
                className="w-full bg-[#3b0711] border border-[#5b101f] rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-rose-400"
              />
            </div>
            <div>
              <label className="block text-xs text-neutral-300 mb-1">
                Category
              </label>
              <input
                value={newProduct.category}
                onChange={(e) =>
                  setNewProduct((p) => ({ ...p, category: e.target.value }))
                }
                className="w-full bg-[#3b0711] border border-[#5b101f] rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-rose-400"
              />
            </div>
          </div>

          <div className="w-full md:w-48">
            <label className="block text-xs text-neutral-300 mb-1">
              Base price (₹)
            </label>
            <input
              value={newProduct.basePrice}
              onChange={(e) =>
                setNewProduct((p) => ({ ...p, basePrice: e.target.value }))
              }
              className="w-full bg-[#3b0711] border border-[#5b101f] rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-rose-400"
            />
          </div>

          <div className="flex flex-col gap-2 text-xs">
            <label className="inline-flex items-center gap-1 cursor-pointer">
              <input
                type="checkbox"
                checked={newProduct.isAvailable}
                onChange={(e) =>
                  setNewProduct((p) => ({
                    ...p,
                    isAvailable: e.target.checked,
                  }))
                }
                className="accent-emerald-500"
              />
              Available
            </label>

            <label className="inline-flex items-center gap-1 cursor-pointer">
              <input
                type="checkbox"
                checked={newProduct.isSignature}
                onChange={(e) =>
                  setNewProduct((p) => ({
                    ...p,
                    isSignature: e.target.checked,
                  }))
                }
                className="accent-amber-500"
              />
              Signature item
            </label>

            <label className="inline-flex items-center gap-1 cursor-pointer">
              <input
                type="checkbox"
                checked={newProduct.isHidden}
                onChange={(e) =>
                  setNewProduct((p) => ({
                    ...p,
                    isHidden: e.target.checked,
                  }))
                }
                className="accent-rose-500"
              />
              Hidden from menu
            </label>
          </div>

          <button
            onClick={createProduct}
            disabled={creating}
            className="px-4 py-2 rounded-full bg-rose-600 hover:bg-rose-500 text-sm font-semibold disabled:opacity-60"
          >
            {creating ? "Creating…" : "Add product"}
          </button>
        </div>
      </section>

      {/* Existing products list */}
      <section className="space-y-3">
        {filteredProducts.length === 0 && (
          <div className="text-sm text-neutral-300 py-8 text-center border border-dashed border-[#5b101f] rounded-xl">
            No products found.
          </div>
        )}

        {filteredProducts.map((p) => {
          const d = drafts[p.id];
          return (
            <div
              key={p.id}
              className="bg-[#34030d] border border-[#5b101f] rounded-xl p-3 flex flex-col md:flex-row md:items-center md:justify-between gap-3"
            >
              <div className="flex-1 space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-xs text-neutral-500">#{p.id}</span>
                  {d && (
                    <input
                      value={d.name}
                      onChange={(e) =>
                        onDraftChange(p.id, { name: e.target.value })
                      }
                      className="flex-1 bg-[#3b0711] border border-[#5b101f] rounded-lg px-2 py-1 text-sm focus:outline-none focus:ring-1 focus:ring-rose-400"
                    />
                  )}
                </div>
                <div className="flex flex-wrap gap-2 text-[11px] text-neutral-300">
                  {d && (
                    <input
                      value={d.category}
                      onChange={(e) =>
                        onDraftChange(p.id, { category: e.target.value })
                      }
                      placeholder="Category"
                      className="bg-[#3b0711] border border-[#5b101f] rounded-full px-2 py-0.5 text-[11px] focus:outline-none focus:ring-1 focus:ring-rose-400"
                    />
                  )}

                  <div className="flex items-center gap-1">
                    <span>₹</span>
                    {d && (
                      <input
                        value={d.basePrice}
                        onChange={(e) =>
                          onDraftChange(p.id, {
                            basePrice: e.target.value,
                          })
                        }
                        className="w-20 bg-[#3b0711] border border-[#5b101f] rounded px-2 py-0.5 text-[11px] focus:outline-none focus:ring-1 focus:ring-rose-400"
                      />
                    )}
                  </div>

                  <label className="inline-flex items-center gap-1 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={!!d?.isAvailable}
                      onChange={(e) =>
                        onDraftChange(p.id, { isAvailable: e.target.checked })
                      }
                      className="accent-emerald-500"
                    />
                    Available
                  </label>

                  <label className="inline-flex items-center gap-1 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={!!d?.isSignature}
                      onChange={(e) =>
                        onDraftChange(p.id, { isSignature: e.target.checked })
                      }
                      className="accent-amber-500"
                    />
                    Signature
                  </label>

                  <label className="inline-flex items-center gap-1 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={!!d?.isHidden}
                      onChange={(e) =>
                        onDraftChange(p.id, { isHidden: e.target.checked })
                      }
                      className="accent-rose-500"
                    />
                    Hidden
                  </label>
                </div>
              </div>

              <button
                onClick={() => saveProduct(p.id)}
                disabled={savingId === p.id}
                className="self-end md:self-auto px-3 py-1.5 rounded-full bg-emerald-600 hover:bg-emerald-500 text-xs font-semibold disabled:opacity-60"
              >
                {savingId === p.id ? "Saving…" : "Save changes"}
              </button>
            </div>
          );
        })}
      </section>
    </div>
  );
}
