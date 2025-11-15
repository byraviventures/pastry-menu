import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma"; // or `import prisma from ...` if you chose default export

// minimal shapes we actually use
type OrderRow = { total: number };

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
  if (from) where.createdAt = { gte: new Date(from) };
  if (to) where.createdAt = { ...(where.createdAt || {}), lte: new Date(to) };

  const [orders, byProduct] = await Promise.all([
    prisma.order.findMany({
      where,
      select: { total: true },
    }),
    prisma.orderItem.groupBy({
      by: ["productName"],
      _sum: {
        lineTotal: true,
        quantity: true,
      },
      where,
    }),
  ]);

  const totalRevenue = orders.reduce((sum, o) => sum + o.total, 0);
  const totalOrders = orders.length;

  const byProductFormatted = byProduct.map((row) => ({
    productName: row.productName,
    revenue: row._sum.lineTotal ?? 0,
    quantity: row._sum.quantity ?? 0,
  }));

  return NextResponse.json({
    totals: {
      revenue: totalRevenue,
      orders: totalOrders,
    },
    byProduct: byProductFormatted,
  });
}

