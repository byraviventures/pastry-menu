// app/api/session/admin/stats/route.ts
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const from = searchParams.get("from");
  const to = searchParams.get("to");

  // ---- date filter for orders -------------------------------------------
  const orderWhere: Record<string, unknown> = {};
  if (from) {
    orderWhere.createdAt = { gte: new Date(from) };
  }
  if (to) {
    orderWhere.createdAt = {
      ...(orderWhere.createdAt as object | undefined),
      lte: new Date(to),
    };
  }

  // 1) get all orders in range (for totalSales)
  const orders = await prisma.order.findMany({
    where: orderWhere,
    select: { total: true },
  });

  // 2) group order items by product (respecting same date filter)
  const orderItemWhere: Record<string, unknown> = {};
  if (from || to) {
    // assumes OrderItem has relation field "order"
    orderItemWhere.order = orderWhere;
  }

  const byProduct = await prisma.orderItem.groupBy({
    by: ["productName"],
    _sum: {
      lineTotal: true,
      quantity: true,
    },
    where: orderItemWhere,
    orderBy: {
      _sum: {
        lineTotal: "desc",
      },
    },
  });

  // ---- shape response ---------------------------------------------------
  const totalSales = orders.reduce(
    (sum, o) => sum + (o.total ?? 0),
    0
  );

  const revenueByProduct = byProduct.map((row) => ({
    productName: row.productName ?? "Unknown",
    quantity: row._sum?.quantity ?? 0,
    revenue: row._sum?.lineTotal ?? 0,
  }));

  return NextResponse.json({
    totalSales,
    revenueByProduct,
  });
}
