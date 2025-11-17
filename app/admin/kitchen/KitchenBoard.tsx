"use client";

import { useEffect, useMemo, useState } from "react";

type OrderStatus =
  | "PENDING"
  | "CONFIRMED"
  | "PREPARING"
  | "OUT_FOR_DELIVERY"
  | "COMPLETED"
  | "CANCELLED";

type FulfilmentMode = "PICKUP" | "DELIVERY" | "OLYMPIA";

type OrderItem = {
  id: number;
  productName: string;
  quantity: number;
};

type Customer = {
  id: number;
  name: string;
  phone: string;
};

type Order = {
  id: number;
  status: OrderStatus;
  fulfilmentMode: FulfilmentMode;
  timeSlot: string;
  createdAt: Date | string;   // ✅ instead of string
  customer: Customer;
  items: OrderItem[];
};

const STATUS_LABELS: Record<OrderStatus, string> = {
  PENDING: "Pending",
  CONFIRMED: "Confirmed",
  PREPARING: "In Kitchen",
  OUT_FOR_DELIVERY: "On the Way",
  COMPLETED: "Completed",
  CANCELLED: "Cancelled",
};

const STATUS_COLORS: Record<OrderStatus, string> = {
  PENDING: "bg-amber-500/20 border-amber-500/60",
  CONFIRMED: "bg-sky-500/20 border-sky-500/60",
  PREPARING: "bg-blue-500/20 border-blue-500/60",
  OUT_FOR_DELIVERY: "bg-purple-500/20 border-purple-500/60",
  COMPLETED: "bg-emerald-500/20 border-emerald-500/60",
  CANCELLED: "bg-red-500/20 border-red-500/60",
};

const MODE_BADGE: Record<FulfilmentMode, string> = {
  PICKUP: "Pickup",
  DELIVERY: "Delivery",
  OLYMPIA: "Olympia",
};

const MODE_COLOR: Record<FulfilmentMode, string> = {
  PICKUP: "bg-emerald-500/15 border-emerald-400/60 text-emerald-100",
  DELIVERY: "bg-indigo-500/15 border-indigo-400/60 text-indigo-100",
  OLYMPIA: "bg-indigo-500/15 border-indigo-400/60 text-indigo-100",
};

type Props = {
  initialOrders: Order[];
};

export default function KitchenBoard({ initialOrders }: Props) {
  const [orders, setOrders] = useState<Order[]>(initialOrders);
  const [filterMode, setFilterMode] = useState<"ALL" | "PICKUP" | "DELIVERY" | "OLYMPIA">(
    "ALL");
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Poll every 7 seconds
  useEffect(() => {
    const fetchOrders = async () => {
      try {
        setIsRefreshing(true);
        const res = await fetch("/api/admin/orders");
        if (!res.ok) return;
        const data = await res.json();
        setOrders(data);
      } finally {
        setIsRefreshing(false);
      }
    };

    fetchOrders();
    const id = setInterval(fetchOrders, 7000);
    return () => clearInterval(id);
  }, []);

  const filtered = useMemo(
    () =>
      orders.filter((o) =>
        filterMode === "ALL" ? true : o.fulfilmentMode === filterMode
      ),
    [orders, filterMode]
  );

  // Group by status for columns
  const grouped: Record<OrderStatus, Order[]> = useMemo(() => {
    const base: any = {
      PENDING: [],
      CONFIRMED: [],
      PREPARING: [],
      OUT_FOR_DELIVERY: [],
      COMPLETED: [],
      CANCELLED: [],
    };
    for (const o of filtered) {
      base[o.status].push(o);
    }
    return base;
  }, [filtered]);

  const updateStatus = async (orderId: number, status: OrderStatus) => {
    try {
      // optimistic update
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, status } : o))
      ); 
      
      const res = await fetch(`/api/admin/orders/${orderId}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        console.error("Status update failed", data);
        // optional rollback:
        // setOrders(prev => prev); // next poll will fix it anyway
        return;
      } 

      const updated = await res.json();

      // sync with whatever DB has
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, status: updated.status } : o))
      );
    } catch (e) {
      console.error(e);
    }
  };

  // Allowed next actions per status
  const actionsForStatus: Record<OrderStatus, OrderStatus[]> = {
    PENDING: ["CONFIRMED", "CANCELLED"],
    CONFIRMED: ["PREPARING", "CANCELLED"],
    PREPARING: ["OUT_FOR_DELIVERY", "COMPLETED"], // if pickup you might jump to COMPLETED
    OUT_FOR_DELIVERY: ["COMPLETED"],
    COMPLETED: [],
    CANCELLED: [],
  };

 const since = (value: Date | string) => {
  const d = new Date(value);  // works for Date and ISO string
  const diffMs = Date.now() - d.getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins <= 0) return "just now";
  if (mins === 1) return "1 min ago";
  if (mins < 60) return `${mins} mins ago`;
  const h = Math.floor(mins / 60);
  return `${h}h ago`;
};

  const columns: OrderStatus[] = [
    "PENDING",
    "CONFIRMED",
    "PREPARING",
    "OUT_FOR_DELIVERY",
    "COMPLETED",
  ];

  return (
    <>
      {/* Filter bar */}
      <div className="max-w-6xl mx-auto px-4 pb-2 flex items-center gap-2">
        <div className="flex gap-2 text-sm">
          {(["ALL", "PICKUP", "DELIVERY", "OLYMPIA"] as const).map((m) => (
            <button
              key={m}
              onClick={() => setFilterMode(m)}
              className={`px-3 py-1.5 rounded-full border text-xs ${
                filterMode === m
                  ? "bg-[#fcefe2] text-[#5f1015] border-[#fcefe2]"
                  : "border-[#fcefe2]/30 text-[#fcefe2]/80 hover:bg-[#fcefe2]/10"
              }`}
            >
              {m === "ALL" ? "All orders" : MODE_BADGE[m]}
            </button>
          ))}
        </div>
        <div className="ml-auto text-xs opacity-70">
          {isRefreshing ? "Refreshing…" : "Live"}
        </div>
      </div>

      {/* Columns */}
      <div className="max-w-6xl mx-auto px-4 pb-6 overflow-x-auto">
        <div className="min-w-max grid grid-cols-5 gap-4">
          {columns.map((status) => (
            <div key={status} className="space-y-2">
              <div
                className={`px-3 py-2 rounded-xl border text-xs font-semibold uppercase tracking-wide ${STATUS_COLORS[status]}`}
              >
                {STATUS_LABELS[status]} ({grouped[status].length})
              </div>

              <div className="space-y-3">
                {grouped[status].map((order) => (
                  <div
                    key={order.id}
                    className="rounded-xl border border-[#fcefe2]/20 bg-[#4a0b0f] p-3 text-xs space-y-2"
                  >
                    <div className="flex items-center gap-2">
                      <div className="font-semibold">
                        #{order.id.toString().padStart(3, "0")}
                      </div>
                      <span
                        className={`ml-1 px-2 py-0.5 rounded-full border text-[10px] ${MODE_COLOR[order.fulfilmentMode]}`}
                      >
                        {MODE_BADGE[order.fulfilmentMode]}
                      </span>
                      <span className="ml-auto opacity-70">
                        {since(order.createdAt)}
                      </span>
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <div className="font-medium">
                          {order.customer?.name || "Unknown"}
                        </div>
                        <div className="opacity-80">
                          {order.customer?.phone}
                        </div>
                      </div>
                      <div className="text-right opacity-80">
                        <div>{order.timeSlot}</div>
                      </div>
                    </div>

                    <div className="border-t border-[#fcefe2]/20 pt-2 space-y-1">
                      {order.items.map((it) => (
                        <div
                          key={it.id}
                          className="flex items-center justify-between"
                        >
                          <span>{it.productName}</span>
                          <span className="font-semibold">× {it.quantity}</span>
                        </div>
                      ))}
                    </div>

                    {actionsForStatus[order.status].length > 0 && (
                      <div className="pt-2 flex flex-wrap gap-1">
                        {actionsForStatus[order.status].map((next) => (
                          <button
                            key={next}
                            onClick={() => updateStatus(order.id, next)}
                            className="px-2 py-1 rounded-full border border-[#fcefe2]/40 text-[11px] hover:bg-[#fcefe2]/10"
                          >
                            {STATUS_LABELS[next]}
                          </button>
                        ))}
                      </div>
                    )}

                    {order.status === "CANCELLED" && (
                      <div className="pt-1 text-red-300 text-[11px]">
                        Cancelled
                      </div>
                    )}
                  </div>
                ))}

                {grouped[status].length === 0 && (
                  <div className="text-[11px] italic opacity-40">
                    No orders in this stage.
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
