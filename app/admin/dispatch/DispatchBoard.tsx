"use client";

import { useEffect, useMemo, useState } from "react";

type OrderStatus =
  | "PENDING"
  | "CONFIRMED"
  | "PREPARING"
  | "OUT_FOR_DELIVERY"
  | "COMPLETED"
  | "CANCELLED";

type FulfilmentFilter = "all" | "pickup" | "delivery" | "olympia";

type Order = {
  id: number;
  displayId?: number;
  status: OrderStatus;
  fulfilmentMode?: string; // "PICKUP" | "DELIVERY" | "OLYMPIA"
  createdAt: string;
  timeSlot?: string | null;
  total?: number;
  paymentMethod?: string | null;
  paymentStatus?: string | null;
  customer?: {
    name?: string | null;
    phone?: string | null;
  } | null;
  items?: {
    id: number;
    productName?: string | null;
    quantity: number;
    variantLabel?: string | null;
  }[];
};

export default function DispatchBoard() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [filterFulfilment, setFilterFulfilment] =
    useState<FulfilmentFilter>("all");
  const [showCompleted, setShowCompleted] = useState(false);
  const [search, setSearch] = useState("");

  // ---- Fetch orders (same API as kitchen) ---------------------------------
  useEffect(() => {
    let timer: NodeJS.Timeout;

    const fetchOrders = async () => {
      try {
        setIsRefreshing(true);
        const res = await fetch("/api/admin/orders");
        if (!res.ok) {
          console.error("Failed to load orders", res.status);
          return;
        }
        const data = (await res.json()) as Order[];
        setOrders(data);
      } catch (e) {
        console.error("Error loading orders", e);
      } finally {
        setIsRefreshing(false);
      }
    };

    fetchOrders();
    timer = setInterval(fetchOrders, 7000);

    return () => clearInterval(timer);
  }, []);

  // ---- Filtered list ------------------------------------------------------
  const filteredOrders = useMemo(() => {
    return orders.filter((o) => {
      if (!showCompleted && o.status === "COMPLETED") return false;

      if (filterFulfilment !== "all") {
        const mode = (o.fulfilmentMode || "").toLowerCase();
        if (filterFulfilment === "pickup" && mode !== "pickup") return false;
        if (filterFulfilment === "delivery" && mode !== "delivery") return false;
        if (filterFulfilment === "olympia" && mode !== "olympia") return false;
      }

      if (search.trim()) {
        const q = search.toLowerCase();
        const name = o.customer?.name?.toLowerCase() || "";
        const phone = o.customer?.phone || "";
        const idStr = String(o.displayId ?? o.id);
        if (!name.includes(q) && !phone.includes(q) && !idStr.includes(q)) {
          return false;
        }
      }

      return true;
    });
  }, [orders, filterFulfilment, showCompleted, search]);

  // ---- Status update helper ----------------------------------------------
  const updateStatus = async (orderId: number, status: OrderStatus) => {
    try {
      // optimistic
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, status } : o))
      );

      const res = await fetch(`/api/admin/orders/${orderId}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });

      if (!res.ok) {
        const body = await res.text();
        console.error("Status update failed", { status: res.status, body });
      }
    } catch (e) {
      console.error("Status update error", e);
    }
  };

  // ---- Small helpers ------------------------------------------------------
  const formatTime = (iso: string) => {
    const d = new Date(iso);
    return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  };

  const modeLabel = (mode?: string) => {
    const m = (mode || "").toUpperCase();
    if (m === "PICKUP") return "Pickup";
    if (m === "DELIVERY") return "Delivery";
    if (m === "OLYMPIA") return "Olympia";
    return "—";
  };

  const statusColorClasses: Record<OrderStatus, string> = {
    PENDING: "bg-yellow-900/40 text-yellow-200 border border-yellow-700",
    CONFIRMED: "bg-blue-900/40 text-blue-100 border border-blue-700",
    PREPARING: "bg-purple-900/40 text-purple-100 border border-purple-700",
    OUT_FOR_DELIVERY: "bg-indigo-900/40 text-indigo-100 border border-indigo-700",
    COMPLETED: "bg-emerald-900/40 text-emerald-100 border border-emerald-700",
    CANCELLED: "bg-rose-900/40 text-rose-100 border border-rose-700",
  };

  // ---- Render -------------------------------------------------------------
  return (
    <div className="min-h-screen bg-[#240007] text-white px-4 py-6 md:px-8">
      <header className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl md:text-3xl font-semibold">
            Brulée FOH – Service & Dispatch
          </h1>
          <p className="text-sm text-neutral-300">
            Confirm, hand over and track today&apos;s orders.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, phone, #id…"
            className="bg-[#3b0711] border border-[#5b101f] rounded-full px-4 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-rose-400"
          />

          <label className="flex items-center gap-1.5 text-xs cursor-pointer">
            <input
              type="checkbox"
              checked={showCompleted}
              onChange={(e) => setShowCompleted(e.target.checked)}
              className="accent-rose-500"
            />
            Show completed
          </label>

          <span className="text-xs text-neutral-400">
            {isRefreshing ? "Refreshing…" : "Live • auto-refresh"}
          </span>
        </div>
      </header>

      {/* Fulfilment filter */}
      <div className="flex flex-wrap gap-2 mb-4">
        {[
          ["all", "All orders"],
          ["pickup", "Pickup"],
          ["delivery", "Delivery"],
          ["olympia", "Olympia"],
        ].map(([value, label]) => {
          const active = filterFulfilment === value;
          return (
            <button
              key={value}
              onClick={() => setFilterFulfilment(value as FulfilmentFilter)}
              className={`text-xs md:text-sm px-3 py-1.5 rounded-full border transition ${
                active
                  ? "bg-rose-600 border-rose-400 text-white"
                  : "bg-[#2a050d] border-[#5b101f] text-neutral-200 hover:bg-[#3b0711]"
              }`}
            >
              {label}
            </button>
          );
        })}
      </div>

      {/* Orders list */}
      <div className="space-y-3">
        {filteredOrders.length === 0 && (
          <div className="text-sm text-neutral-300 py-8 text-center border border-dashed border-[#5b101f] rounded-xl">
            No orders matching this filter.
          </div>
        )}

        {filteredOrders.map((o) => (
          <div
            key={o.id}
            className="bg-[#34030d] border border-[#5b101f] rounded-xl p-4 flex flex-col gap-3 md:flex-row md:items-start md:justify-between"
          >
            {/* Left: basic info */}
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-semibold">
                  #{o.displayId ?? o.id}
                </span>
                <span className="text-xs text-neutral-400">
                  {formatTime(o.createdAt)}
                </span>
                <span className="text-[10px] uppercase tracking-wide px-2 py-0.5 rounded-full bg-[#22030a] border border-[#7b1a30] text-rose-100">
                  {modeLabel(o.fulfilmentMode)}
                </span>
                {o.timeSlot && (
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#1f2a30] text-teal-100 border border-teal-700">
                    Slot: {o.timeSlot}
                  </span>
                )}
              </div>

              <div className="text-sm">
                <p className="font-medium">
                  {o.customer?.name || "Walk-in customer"}
                </p>
                {o.customer?.phone && (
                  <p className="text-xs text-neutral-300">
                    {o.customer.phone}
                  </p>
                )}
              </div>

              {o.items && o.items.length > 0 && (
                <div className="text-xs text-neutral-200">
                  {o.items.map((it) => (
                    <div key={it.id}>
                      {it.quantity} × {it.productName}
                      {it.variantLabel ? ` (${it.variantLabel})` : ""}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Right: status, total, actions */}
            <div className="flex flex-col items-start md:items-end gap-2 min-w-[220px]">
              <div className="flex flex-wrap gap-2 items-center">
                <span
                  className={`text-[10px] px-2 py-0.5 rounded-full ${
                    statusColorClasses[o.status]
                  }`}
                >
                  {o.status.replace(/_/g, " ")}
                </span>

                {o.paymentStatus && (
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#12291e] text-emerald-100 border border-emerald-700">
                    {o.paymentStatus}
                  </span>
                )}

                {typeof o.total === "number" && (
                  <span className="text-sm font-semibold">
                    ₹{o.total.toFixed(0)}
                  </span>
                )}
              </div>

              {/* Actions */}
              <div className="flex flex-wrap gap-2 justify-end">
                {o.status === "PENDING" && (
                  <>
                    <button
                      onClick={() => updateStatus(o.id, "CONFIRMED")}
                      className="text-xs px-3 py-1 rounded-full bg-blue-700 hover:bg-blue-600"
                    >
                      Confirm
                    </button>
                    <button
                      onClick={() => updateStatus(o.id, "CANCELLED")}
                      className="text-xs px-3 py-1 rounded-full bg-rose-700 hover:bg-rose-600"
                    >
                      Cancel
                    </button>
                  </>
                )}

                {o.status === "CONFIRMED" && (
                  <button
                    onClick={() => updateStatus(o.id, "PREPARING")}
                    className="text-xs px-3 py-1 rounded-full bg-purple-700 hover:bg-purple-600"
                  >
                    Send to kitchen
                  </button>
                )}

                {o.status === "PREPARING" && (
                  <>
                    {o.fulfilmentMode === "PICKUP" && (
                      <button
                        onClick={() =>
                          updateStatus(o.id, "COMPLETED")
                        }
                        className="text-xs px-3 py-1 rounded-full bg-emerald-700 hover:bg-emerald-600"
                      >
                        Picked up
                      </button>
                    )}
                    {o.fulfilmentMode !== "PICKUP" && (
                      <button
                        onClick={() =>
                          updateStatus(o.id, "OUT_FOR_DELIVERY")
                        }
                        className="text-xs px-3 py-1 rounded-full bg-indigo-700 hover:bg-indigo-600"
                      >
                        Out for delivery
                      </button>
                    )}
                  </>
                )}

                {o.status === "OUT_FOR_DELIVERY" && (
                  <button
                    onClick={() => updateStatus(o.id, "COMPLETED")}
                    className="text-xs px-3 py-1 rounded-full bg-emerald-700 hover:bg-emerald-600"
                  >
                    Delivered
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
