import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

type OrderRow = { total: number | null };

type ByProductRow = {
  productName: string;
  _sum: {
    lineTotal: number | null;
    quantity: number | null;
  };
};

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const from = searchParams.get("from");
  const to = searchParams.get("to");

  const where: any = {};
  if (from || to) {
    where.createdAt = {};
    if (from) where.createdAt.gte = new Date(from);
    if (to) where.createdAt.lte = new Date(to);
  }

  const [orders, byProduct] = await Promise.all<
    [OrderRow[], ByProductRow[]]
  >([
    prisma.order.findMany({
      where,
      select: { total: true }, // we only need total here
    }),
    prisma.orderItem.groupBy({
      by: ["productName"],
      _sum: { lineTotal: true, quantity: true },
    }),
  ]);

  // 👉 give s and o explicit types
  const totalRevenue = orders.reduce(
    (s: number, o: OrderRow) => s + (o.total ?? 0),
    0
  );
  const orderCount = orders.length;

  return NextResponse.json({
    totalRevenue,
    orderCount,
    avgOrderValue: orderCount ? Math.round(totalRevenue / orderCount) : 0,
    // 👉 give p an explicit type & use _sum
    byProduct: byProduct.map((p: ByProductRow) => ({
      productName: p.productName,
      quantity: p._sum.quantity ?? 0,
      revenue: p._sum.lineTotal ?? 0,
    })),
  });
}
