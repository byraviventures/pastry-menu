import { prisma } from "@/lib/prisma";
import KitchenBoard from "./KitchenBoard";

function startOfToday() {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}

export const dynamic = "force-dynamic"; // make sure it doesn't cache

export default async function KitchenPage() {
  const initialOrders = await prisma.order.findMany({
    where: {
      createdAt: { gte: startOfToday() },
    },
    orderBy: { createdAt: "asc" },
    include: {
      customer: true,
      items: true,
    },
  });

  return (
    <div className="min-h-screen bg-[#300709] text-[#fcefe2]">
      <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
        <h1 className="text-xl font-semibold">
          Brulée Kitchen Screen – Today&apos;s Orders
        </h1>
        <span className="text-xs opacity-70">
          Auto-refresh every 7s • {new Date().toLocaleTimeString()}
        </span>
      </div>

      <KitchenBoard initialOrders={initialOrders} />
    </div>
  );
}
